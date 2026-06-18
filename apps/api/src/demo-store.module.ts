import { Global, Module } from "@nestjs/common";
import { DemoStore } from "./demo-store.service.js";

@Global()
@Module({
  providers: [DemoStore],
  exports: [DemoStore]
})
export class DemoStoreModule {}
