import { Response as ExResponse, Request as ExRequest } from "express";
import { BuiltByBitService } from "../../controller/builtbybit.controller";
import Container from "typedi";
import {
    Controller,
    Post,
    Request,
    Route,
    SuccessResponse,
    Tags,
} from "tsoa";

@Route("builtbybit")
@Tags("BuiltByBit")
export class BuiltByBitController extends Controller {
    builtByBitService!: BuiltByBitService;

    constructor() {
        super();
        this.builtByBitService = Container.get(BuiltByBitService);
    }

    @Post("license")
    @SuccessResponse(200, "License created")
    public async createLicense(
        @Request() request: ExRequest,
    ): Promise<void> {
        const response = request.res as ExResponse;

        const body = request.body as {
            builtbybit?: string;
            steam_id?: string;
            user_id?: string;
            resource_id?: string;
            version_id?: string;
            version_number?: string;
            secret?: string;
        };

        const required = ["builtbybit", "steam_id", "user_id", "resource_id", "version_id", "version_number", "secret"] as const;
        const missing = required.filter(k => !body[k]);
        if (missing.length > 0) {
            response.status(422).send(`Missing required fields: ${missing.join(", ")}`);
            return;
        }

        try {
            const license = await this.builtByBitService.createLicense({
                builtbybit: body.builtbybit === "true",
                steam_id: body.steam_id!,
                user_id: body.user_id!,
                resource_id: body.resource_id!,
                version_id: body.version_id!,
                version_number: body.version_number!,
                secret: body.secret!,
            });

            response.setHeader("Content-Type", "text/plain");
            response.send(license.licenseKey);
        } catch (err) {
            console.error(err);
            response.status(500).send("Internal server error");
            return;
        }
    }
}