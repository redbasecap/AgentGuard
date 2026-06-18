import { Module } from "@nestjs/common";
import { LocalConnectorController } from "./local-connector.controller.js";

@Module({
  controllers: [LocalConnectorController]
})
export class LocalConnectorModule {}
