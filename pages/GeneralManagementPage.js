import BasePage from "./BasePage.js";

export default class GeneralManagementPage extends BasePage {
  constructor(page) {
    super(page);
    this.page = page;

    // Navigation
    this.generalManagementLink = page.getByRole("link", {
      name: /general management/i,
    });
    this.addLink = page.locator("#add-more-btn");

    // Form fields
    this.keyInput = page.locator('input[name$=".SettingName"]').last();
    this.valueInput = page.locator('input[name$=".SettingValue"]').last();

    // Buttons
    this.addButton = page.getByRole("button", { name: /add|update/i });
    this.cancelButton = page.getByRole("button", { name: /cancel/i });
    this.confirmButton = page.getByRole("button", { name: /confirm|ok|yes|delete/i }).first();
    this.OkButtonOnDeletePopup = page.getByRole('button', { name: 'OK', exact: true });

    // Settings list - all rows with delete buttons
    this.settingRows = page.locator('input[name$=".SettingName"]');
  }

  // ---------- Navigation ----------
  async goToGeneralManagement() {
    await this.generalManagementLink.waitFor({ state: "visible" });
    await this.generalManagementLink.click();
  }

  async clickAddLink() {
    await this.addLink.waitFor({ state: "visible" });
    await this.addLink.click();
  }

  // Fill Form
  async fillForm(generalSettingData, type = "add") {
    const { key, value } = generalSettingData;
    if (key) {
      await this.keyInput.waitFor({ state: "visible" });
      await this.keyInput.fill(key);
    }

    if (value) {
      await this.valueInput.waitFor({ state: "visible" });
      await this.valueInput.fill(value);
    }
  }

  // Add General Setting
  async addGeneralSetting(generalSettingData) {
    await this.fillForm(generalSettingData);
    await this.addButton.waitFor({ state: "visible" });
    await this.addButton.click();
  }

  // ---------- Delete General Setting by Key Name ----------
  /**
   * Get all general settings with their key names and delete button locators
   * Uses multiple strategies to find delete buttons based on common patterns
   * @returns {Promise<Array>} Array of settings with key and delete button info
   */
  async getAllSettingsWithDeleteButtons() {
    const settings = [];

    const rows = this.page.locator('#fields-container .field-group');
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);

      const keyInput = row.locator('input[name$=".SettingName"]');
      const deleteButton = row.locator('button.delete-btn');

      settings.push({
        index: i,
        keyName: await keyInput.inputValue(),
        keyInput,
        deleteButton,
        canDelete: await deleteButton.isVisible(),
      });
      await this.page.waitForTimeout(500); // Small delay to ensure stability
    }

    return settings;
  }

  /**
   * Find a specific setting by its key name
   * @param {string} keyName - The key name to search for
   * @returns {Promise<Object|null>} Setting object or null if not found
   */
  async findSettingByKeyName(keyName) {
    const settings = await this.getAllSettingsWithDeleteButtons();
    return settings.find((setting) => setting.keyName === keyName) || null;
  }

  /**
   * Delete a general setting by its key name
   * @param {string} keyName - The key name of the setting to delete
   * @returns {Promise<boolean>} True if deletion was successful, false otherwise
   */
  async deleteSettingByKeyName(keyName) {
    const setting = await this.findSettingByKeyName(keyName);

    if (!setting) {
      return false;
    }

    try {
      // Scroll into view if needed
      await setting.deleteButton.scrollIntoViewIfNeeded();

      // Wait for delete button to be visible and clickable
      await setting.deleteButton.waitFor({ state: "visible" });
      await setting.deleteButton.click();

      // Wait for potential confirmation dialog
      try {
        await this.confirmButton.waitFor({ state: "visible", timeout: 3000 });
        await this.confirmButton.click();

        await this.OkButtonOnDeletePopup.waitFor({ state: "visible" });
        await this.OkButtonOnDeletePopup.click();
      } catch (e) {
        // No confirmation dialog, deletion might be immediate
      }

      return true;
    } catch (error) {

      return false;
    }
  }

  /**
   * Get list of all available settings key names
   * @returns {Promise<Array<string>>} Array of key names
   */
  async getAllSettingKeyNames() {
    const settings = await this.getAllSettingsWithDeleteButtons();
    return settings.map((setting) => setting.keyName);
  }

  /**
   * Check if a setting with the given key name exists
   * @param {string} keyName - The key name to search for
   * @returns {Promise<boolean>} True if setting exists, false otherwise
   */
  async settingExists(keyName) {
    const setting = await this.findSettingByKeyName(keyName);
    return setting !== null;
  }

  /**
   * Debug method: Print all settings and their delete button status
   * Useful for understanding the page structure
   */
  async debugPrintAllSettings() {
    const keyInputs = this.page.locator('input[name$=".SettingName"]');
    const count = await keyInputs.count();



    for (let i = 0; i < count; i++) {
      const keyInput = keyInputs.nth(i);
      const keyValue = await keyInput.inputValue();
      const valueInput = this.page
        .locator('input[name$=".SettingValue"]')
        .nth(i);
      const settingValue = await valueInput.inputValue();
    }
  }
}
