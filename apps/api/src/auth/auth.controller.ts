import { Body, Controller, Post } from "@nestjs/common";

@Controller("auth")
export class AuthController {
  @Post("login")
  login(@Body() body: { email?: string }) {
    return {
      accessToken: "dev_mock_jwt",
      user: {
        id: "user_demo",
        email: body.email ?? "operator@moonlink-demo.ch",
        name: "AgentGuard Operator"
      }
    };
  }
}
