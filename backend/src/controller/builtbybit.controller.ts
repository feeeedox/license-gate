import { Service } from "typedi";
import { prisma } from "../prisma";
import { randomUUID } from "crypto";
import {ShowError} from "../utils/ShowError";


interface CreateBuiltByBitLicenseInput {
    builtbybit: boolean;

    steam_id: string;
    user_id: string;

    resource_id: string;
    version_id: string;
    version_number: string;

    secret: string;
}


@Service()
export class BuiltByBitService {

    async createLicense(
        input: CreateBuiltByBitLicenseInput
    ) {
        const product = await prisma.builtByBitProduct.findUnique({
            where: {
                secret: input.secret
            }
        });

        if (!product) {
            throw new ShowError(
                "Invalid BuiltByBit secret.",
                "invalid-secret"
            );
        }

        if (product.resourceId !== input.resource_id) {
            throw new ShowError(
                "Invalid BuiltByBit resource.",
                "invalid-request"
            );
        }

        // TODO: choose a better way to store the user id lol
        const existingLicense = await prisma.license.findFirst({
            where: {
                userId: product.userId,
                notes: {
                    contains: `BuiltByBit User ID: ${input.user_id}`,
                },
                AND: {
                    notes: {
                        contains: `Resource ID: ${input.resource_id}`,
                    },
                },
            },
        });

        if (existingLicense) {
            return existingLicense;
        }

        const expirationDate =
            product.expirationDays
                ? new Date(
                    Date.now() +
                    product.expirationDays *
                    24 *
                    60 *
                    60 *
                    1000
                )
                : null;

        return prisma.license.create({
            data: {
                userId: product.userId,
                licenseKey: randomUUID(),
                name: product.name,
                notes: [
                    `Source: BuiltByBit`,
                    `Steam ID: ${input.steam_id}`,
                    `BuiltByBit User ID: ${input.user_id}`,
                    `Resource ID: ${input.resource_id}`,
                    `Version ID: ${input.version_id}`,
                    `Version: ${input.version_number}`,
                ].join("\n"),
                ipLimit: product.ipLimit,
                licenseScope: product.licenseScope,
                expirationDate,
                validationPoints: product.validationPoints,
                validationLimit: product.validationLimit,
                replenishAmount: product.replenishAmount,
                replenishInterval: product.replenishInterval,
            },
        });
    }
}