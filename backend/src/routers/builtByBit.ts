import { randomBytes } from "crypto";
import { z } from "zod";

import { prisma } from "../prisma";
import { protectedProcedure, router } from "../trpc";

function generateSecret() {
    return randomBytes(32).toString("hex");
}

export const builtByBitRouter = router({
    list: protectedProcedure.query(async ({ ctx: { userId } }) => {
        return prisma.builtByBitProduct.findMany({
            where: {
                userId,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }),

    create: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1),
                resourceId: z.string().min(1),

                licenseScope: z.string().nullable(),
                ipLimit: z.number().nullable(),
                expirationDays: z.number().nullable(),

                validationPoints: z.number().nullable(),
                validationLimit: z.number().nullable(),

                replenishAmount: z.number().nullable(),
                replenishInterval: z
                    .enum([
                        "TEN_SECONDS",
                        "MINUTE",
                        "HOUR",
                        "DAY",
                    ])
                    .nullable(),
            })
        )
        .mutation(async ({ ctx: { userId }, input }) => {
            return prisma.builtByBitProduct.create({
                data: {
                    ...input,
                    userId,
                    secret: generateSecret(),
                },
            });
        }),

    update: protectedProcedure
        .input(
            z.object({
                id: z.number(),

                name: z.string().min(1),

                licenseScope: z.string().nullable(),
                ipLimit: z.number().nullable(),
                expirationDays: z.number().nullable(),

                validationPoints: z.number().nullable(),
                validationLimit: z.number().nullable(),

                replenishAmount: z.number().nullable(),
                replenishInterval: z
                    .enum([
                        "TEN_SECONDS",
                        "MINUTE",
                        "HOUR",
                        "DAY",
                    ])
                    .nullable(),
            })
        )
        .mutation(async ({ ctx: { userId }, input }) => {
            const { id, ...data } = input;

            return prisma.builtByBitProduct.updateMany({
                where: {
                    id,
                    userId,
                },
                data,
            });
        }),

    resetSecret: protectedProcedure
        .input(z.object({
            id: z.number(),
        }))
        .mutation(async ({ ctx: { userId }, input }) => {
            return prisma.builtByBitProduct.update({
                where: {
                    id: input.id,
                    userId,
                },
                data: {
                    secret: generateSecret(),
                },
            });
        }),

    delete: protectedProcedure
        .input(z.object({
            id: z.number(),
        }))
        .mutation(async ({ ctx: { userId }, input }) => {
            return prisma.builtByBitProduct.deleteMany({
                where: {
                    id: input.id,
                    userId,
                },
            });
        }),
});