import { redirect } from "next/navigation";
import { loginAction, logoutAction, signUpAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<{
    next?: string;
    mode?: string;
    error?: string;
    message?: string;
  }>;
};

function getBannerTone(type: "error" | "message") {
  return type === "error" ? "auth-banner auth-banner-error" : "auth-banner auth-banner-success";
}

function getErrorMessage(error?: string) {
  if (!error) {
    return null;
  }

  if (error === "signin") {
    return "Please sign in before opening the admin panel.";
  }

  if (error === "admin") {
    return "This account is signed in, but only rxedgg@gmail.com can access the admin panel.";
  }

  return error;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const nextPath = params?.next?.startsWith("/") ? params.next : "/admin";
  const currentUser = await getCurrentUser();

  if (currentUser?.isAdmin && nextPath === "/admin") {
    redirect("/admin");
  }

  return (
    <main className="inner-page auth-page">
      <section className="page-hero page-hero-panel auth-hero">
        <div className="page-kicker-row">
          <p className="eyebrow">Account</p>
          <span className="status-pill">Admin access</span>
        </div>
        <h1>Log in or create an account for the Synth Era admin system.</h1>
        <p className="page-intro">
          The admin panel is limited to <strong>rxedgg@gmail.com</strong>. Other accounts can be
          created, but they will not be allowed into the admin dashboard.
        </p>
        {getErrorMessage(params?.error) ? (
          <p className={getBannerTone("error")}>{getErrorMessage(params?.error)}</p>
        ) : null}
        {params?.message === "signedout" ? (
          <p className={getBannerTone("message")}>You have been signed out.</p>
        ) : null}
        {currentUser && !currentUser.isAdmin ? (
          <div className="auth-current-user">
            <p>
              Signed in as <strong>{currentUser.email}</strong>, but this account does not have
              admin access.
            </p>
            <form action={logoutAction}>
              <button className="button button-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        ) : null}
      </section>

      <section className="auth-grid">
        <form action={loginAction} className="info-card admin-form auth-card">
          <span className="story-label">Log in</span>
          <input type="hidden" name="next" value={nextPath} />
          <label>
            Email
            <input name="email" type="email" placeholder="rxedgg@gmail.com" required />
          </label>
          <label>
            Password
            <input name="password" type="password" placeholder="Enter your password" required />
          </label>
          <button className="button button-solid checkout-button" type="submit">
            Log in
          </button>
        </form>

        <form action={signUpAction} className="info-card admin-form auth-card">
          <span className="story-label">Sign up</span>
          <input type="hidden" name="next" value={nextPath} />
          <label>
            Email
            <input name="email" type="email" placeholder="rxedgg@gmail.com" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>
          <button className="button button-outline checkout-button" type="submit">
            Create account
          </button>
        </form>
      </section>
    </main>
  );
}
