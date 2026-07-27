import { test, expect } from "@playwright/test";
import DeviceManagementPage from "../pages/DeviceManagementPage";
import { generateRandomDeviceData } from "../helpers/utils";

let deviceManagementPage: DeviceManagementPage;

test.describe("Admin Panel - Device Management Tests", () => {
    test.beforeEach(async ({ page }) => {
        deviceManagementPage = new DeviceManagementPage(page);
        await deviceManagementPage.goto(process.env.ADMIN_PANEL_URL);
        await deviceManagementPage.goToDeviceManagement();
        await page.waitForLoadState("networkidle", { timeout: 30000 });
    });

    // Add Device  
    test("should add a device successfully", async () => {
        const deviceData = generateRandomDeviceData();
        await deviceManagementPage.clickAddLink();
        await deviceManagementPage.fillForm(deviceData);
        await deviceManagementPage.clickAddButton();
        await deviceManagementPage.successMessage.first().waitFor({ state: "visible" });
    });

    // Edit Device
    test("should edit a device successfully", async ({ page }) => {
        const deviceData = generateRandomDeviceData();
        await deviceManagementPage.addDevice(deviceData);
        await page.waitForTimeout(2000);
        await deviceManagementPage.clickEditButton();

        // Update data to test edit functionality
        deviceData.deviceName = deviceData.deviceName + " Edited";
        deviceData.osVersion = "15";

        await deviceManagementPage.editDevice({ deviceName: deviceData.deviceName, osVersion: deviceData.osVersion });
        await deviceManagementPage.successMessage.first().waitFor({ state: "visible" });
    });

    // Search Device
    test("should search for a device successfully", async ({ page }) => {
        const deviceData = generateRandomDeviceData();
        await deviceManagementPage.addDevice(deviceData);
        await page.waitForTimeout(2000);
        await deviceManagementPage.searchInTable(deviceData.deviceName);

        // Add assertions to verify the search results are correct
        await expect(page.getByText("Showing 1 to 1 of 1 entries")).toBeVisible();
    });

    // Delete Device
    test("should delete a device successfully", async ({ page }) => {
        const deviceData = generateRandomDeviceData();
        await deviceManagementPage.addDevice(deviceData);
        await page.waitForTimeout(2000);
        // Delete first device from the table search result
        await deviceManagementPage.searchInTable(deviceData.deviceName);
        await deviceManagementPage.deleteDevice();
        await deviceManagementPage.successMessage.first().waitFor({ state: "visible" });
    });
});
