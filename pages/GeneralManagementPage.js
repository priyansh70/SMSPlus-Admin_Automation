import BasePage from "./BasePage";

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
    const keyInputs = this.page.locator('input[name$=".SettingName"]');
    const count = await keyInputs.count();

    for (let i = 0; i < count; i++) {
      const keyInput = keyInputs.nth(i);
      const keyValue = await keyInput.inputValue();
      
      // Get the form containing this input
      const form = keyInput.locator("xpath=ancestor::form");
      
      // Try to find delete button - look for:
      // 1. Button with trash icon (svg with trash class)
      // 2. Button with delete text
      // 3. Button with trash/delete data attribute
      // 4. Red delete button (usually has danger class or red background)
      let deleteButton = form.locator('button svg.fa-trash, button .fa-trash, button [class*="trash"]').first();
      
      // If not found, try looking for buttons with specific patterns
      if (await deleteButton.count() === 0) {
        // Look for any button that might be a delete button based on styling or position
        deleteButton = form.locator('button:has(svg)').last();
      }

      settings.push({
        index: i,
        keyName: keyValue,
        keyInput: keyInput,
        deleteButton: deleteButton,
      });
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
      console.log(`Setting with key "${keyName}" not found`);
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
        const confirmButton = this.page.getByRole("button", { name: /confirm|ok|yes|delete/i }).first();
        await confirmButton.waitFor({ state: "visible", timeout: 3000 });
        await confirmButton.click();
      } catch (e) {
        // No confirmation dialog, deletion might be immediate
      }

      return true;
    } catch (error) {
      console.log(`Error deleting setting "${keyName}": ${error.message}`);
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

    console.log(`\n========== General Settings (Total: ${count}) ==========`);
    
    for (let i = 0; i < count; i++) {
      const keyInput = keyInputs.nth(i);
      const keyValue = await keyInput.inputValue();
      const valueInput = this.page
        .locator('input[name$=".SettingValue"]')
        .nth(i);
      const settingValue = await valueInput.inputValue();
      
      console.log(`${i + 1}. Key: "${keyValue}" | Value: "${settingValue}"`);
    }
    
    console.log(`=============================================\n`);
  }
}
