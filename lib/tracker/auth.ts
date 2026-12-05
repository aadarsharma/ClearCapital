import { getServerSession, type NextAuthOptions } from "next-auth"
import GitHubProvider from "next-auth/providers/github"
import { isOwner } from "./config.ts"

export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_SECRET ?? "",
      authorization: { params: { scope: "read:user" } },
    }),
  ],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  callbacks: {
    signIn: ({ account }) => isOwner(account?.providerAccountId),
    // Checked on every request, so changing the allowed account ends old sessions
    session: ({ session, token }) => ({ ...session, owner: isOwner(token.sub) }),
  },
}

export async function signedInOwner() {
  const session = (await getServerSession(authOptions)) as { owner?: boolean } | null
  return session?.owner === true
}
