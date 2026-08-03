import { test, expect } from "@playwright/test";
import GeneralManagementPage from "../pages/GeneralManagementPage";

let generalManagementPage: GeneralManagementPage;

const generalSettingData = {
  key: "zasite_name",
  value: "My Test Site",
};

test.describe("Admin Panel - General Management Tests", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ page }) => {
    generalManagementPage = new GeneralManagementPage(page);
    await generalManagementPage.goto(process.env.ADMIN_PANEL_URL);
    await generalManagementPage.goToGeneralManagement();
    await page.waitForLoadState("networkidle", { timeout: 30000 });
  });

  test("Add General Setting", async () => {
    await generalManagementPage.clickAddLink();
    await generalManagementPage.addGeneralSetting(generalSettingData);
  });

  test("Delete General setting", async () => {

    // Delete the setting by its key name
    const deleted = await generalManagementPage.deleteSettingByKeyName(
      generalSettingData.key,
    );

    expect(deleted).toBe(true);

    // Verify the setting is deleted
    const settingExists = await generalManagementPage.settingExists(
      generalSettingData.key,
    );
    expect(settingExists).toBe(false);
  });
});
