import { test, expect } from "@playwright/test";
import UserPage from "../pages/UserPage";

let userPage: UserPage;

const userData = {
  firstName: "Unlist",
  lastName: "Email",
  email: "nidhi@evincedev.com",
  mobileNumber: "3418763548",
};

test.describe("Admin Panel - User Management Tests", () => {

  test.beforeEach(async ({ page }) => {
    userPage = new UserPage(page);
    await userPage.goto(process.env.ADMIN_PANEL_URL);
    await userPage.goToUserManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  // Edit first User of the table
  test("should edit a user successfully", async () => {
    await userPage.searchInTable(); // Use default search to find a user
    await userPage.clickEdit();
    await userPage.editUserDetails("NewFirstName", "NewLastName");
    await userPage.successMessage.first().waitFor({ state: "visible" });
  });

  // Search User - by passing user details
  test("should search for a user successfully", async ({ page }) => {
    await userPage.searchInTable(userData);

    // Add assertions to verify the search results are correct
    await expect(page.getByText("Showing 1 to 1 of 1 entries")).toBeVisible();
  });

  // Delete first User of the table
  test("should delete a user successfully", async () => {
    // Delete first User of the table
    await userPage.searchInTable();
    await userPage.deleteUser();
    await userPage.successMessage.first().waitFor({ state: "visible" });
  });

  // Search User Test - without passing any details (should search by default values of the first row)
  test("should search for a user successfully - without passing anything", async ({ page }) => {
    await userPage.searchInTable();
    
    // Add assertions to verify the search results are correct
    await expect(page.getByText("Showing 1 to 1 of 1 entries")).toBeVisible();
  });
});
