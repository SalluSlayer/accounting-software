import { Module } from "@nestjs/common";

import { FoundationController } from "./foundation.controller.js";
import { FoundationStateService } from "./foundation-state.service.js";

@Module({
  controllers: [FoundationController],
  providers: [FoundationStateService],
  exports: [FoundationStateService],
})
export class FoundationModule {}
