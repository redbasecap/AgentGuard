import { Injectable } from "@nestjs/common";

@Injectable()
export class GithubService {
  createPullRequest(input: Record<string, unknown>) {
    return {
      mocked: true,
      status: "created",
      prUrl: "https://github.com/moonlink/app/pull/42",
      input
    };
  }

  commentOnIssue(input: Record<string, unknown>) {
    return {
      mocked: true,
      status: "commented",
      input
    };
  }
}
