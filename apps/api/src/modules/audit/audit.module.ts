import { Module } from "@nestjs/common";

import { FoundationModule } from "../foundation/foundation.module.js";
import { AuditController } from "./audit.controller.js";

@Module({
  imports: [FoundationModule],
  controllers: [AuditController],
})
export class AuditModule {}
