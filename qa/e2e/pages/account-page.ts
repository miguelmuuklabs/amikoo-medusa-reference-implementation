import { Locator } from "@playwright/test"
import { BasePage } from "./base-page"

/**
 * /{cc}/account: sign-in and register views (signed out) and the overview
 * (signed in). Form labels are not linked to inputs, so fields are located by
 * testId. "register-button" is shared by the "Join us" toggle and the "Join"
 * submit, so those two are located by role and name instead.
 */
export class AccountPage extends BasePage {
  async goto(subPath = ""): Promise<void> {
    await this.page.goto(this.localized(`/account${subPath}`))
  }

  // Sign-in view
  get signInHeading(): Locator {
    return this.page.getByRole("heading", { name: "Welcome back" })
  }

  get loginForm(): Locator {
    return this.page.getByTestId("login-page")
  }

  get signInButton(): Locator {
    return this.loginForm.getByRole("button", { name: "Sign in" })
  }

  get loginError(): Locator {
    return this.page.getByTestId("login-error-message")
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.loginForm.getByTestId("email-input").fill(email)
    await this.loginForm.getByTestId("password-input").fill(password)
    await this.signInButton.click()
  }

  // Register view
  get registerForm(): Locator {
    return this.page.getByTestId("register-page")
  }

  async openRegister(): Promise<void> {
    await this.page.getByRole("button", { name: "Join us" }).click()
  }

  async register(input: { first_name: string; last_name: string; email: string; password: string }): Promise<void> {
    await this.registerForm.getByTestId("first-name-input").fill(input.first_name)
    await this.registerForm.getByTestId("last-name-input").fill(input.last_name)
    await this.registerForm.getByTestId("email-input").fill(input.email)
    await this.registerForm.getByTestId("password-input").fill(input.password)
    await this.registerForm.getByRole("button", { name: "Join", exact: true }).click()
  }

  // Signed-in overview
  get welcomeMessage(): Locator {
    return this.page.getByTestId("welcome-message")
  }

  get customerEmail(): Locator {
    return this.page.getByTestId("customer-email")
  }
}
