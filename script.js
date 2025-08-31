document.addEventListener('DOMContentLoaded', function() {
    // Security: Input validation and sanitization functions
    function sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        return input.replace(/[<>"'&]/g, function(match) {
            const map = {
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#x27;',
                '&': '&amp;'
            };
            return map[match];
        });
    }
    
    function validateNumericInput(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
        const num = parseFloat(value);
        if (isNaN(num) || num < min || num > max) {
            return null;
        }
        return num;
    }
    
    function validateResourceName(name) {
        if (!name || typeof name !== 'string') return false;
        const sanitized = sanitizeInput(name.trim());
        return sanitized.length > 0 && sanitized.length <= 100;
    }
    
    // Get references to DOM elements
    const resourceInputs = document.getElementById('resource-inputs');
    const addResourceBtn = document.getElementById('add-resource');
    const grandTotalElement = document.getElementById('grand-total');
    const convertedTotalElement = document.getElementById('converted-total');
    const currencyLabelElement = document.getElementById('currency-label');
    const currencySelectorElement = document.getElementById('currency-selector');
    const ronPriceElement = document.getElementById('ron-price');
    
    // Store the current RON price in different currencies
    let currentRonPriceUSD = 0; // RON price in USD
    let currentRonPricePHP = 0; // RON price in PHP
    let phpToUsdRate = 56; // Default PHP to USD rate (approximate)(1 USD = ~56.5 PHP)
    
    // Sabong Saga resource data with current marketplace pricing
    // Updated with all 32 resources and accurate current prices
    const sabongSagaResources = {
        // Essences
        'violet_essence': { name: 'Violet Essence', value: 0.007, category: 'Essences' },
        'red_essence': { name: 'Red Essence', value: 0.0073, category: 'Essences' },
        'yellow_essence': { name: 'Yellow Essence', value: 0.0073, category: 'Essences' },
        'blue_essence': { name: 'Blue Essence', value: 0.0073, category: 'Essences' },
        'green_essence': { name: 'Green Essence', value: 0.008, category: 'Essences' },
        'black_essence': { name: 'Black Essence', value: 0.009, category: 'Essences' },
        'orange_essence': { name: 'Orange Essence', value: 0.01, category: 'Essences' },
        // Corn
        'black_corn': { name: 'Black Corn', value: 0.01, category: 'Corn' },
        'green_corn': { name: 'Green Corn', value: 0.01, category: 'Corn' },
        'yellow_corn': { name: 'Yellow Corn', value: 0.012, category: 'Corn' },
        'orange_corn': { name: 'Orange Corn', value: 0.012, category: 'Corn' },
        'blue_corn': { name: 'Blue Corn', value: 0.015, category: 'Corn' },
        'red_corn': { name: 'Red Corn', value: 0.015, category: 'Corn' },
        'violet_corn': { name: 'Violet Corn', value: 0.015, category: 'Corn' },
        // Shards
        'aegis_shard': { name: 'Aegis Shard', value: 0.025, category: 'Shards' },
        'vitalis_shard': { name: 'Vitalis Shard', value: 0.025, category: 'Shards' },
        'shade_shard': { name: 'Shade Shard', value: 0.028, category: 'Shards' },
        'surge_shard': { name: 'Surge Shard', value: 0.034, category: 'Shards' },
        'fervor_shard': { name: 'Fervor Shard', value: 0.035, category: 'Shards' },
        'gale_shard': { name: 'Gale Shard', value: 0.045, category: 'Shards' },
        'savage_shard': { name: 'Savage Shard', value: 0.05, category: 'Shards' },
        // Special Items
        'shiny_corn': { name: 'Shiny Corn', value: 0.07, category: 'Special Corn' },
        'shiny_shard': { name: 'Shiny Shard', value: 0.25, category: 'Special Shards' },
        // Cookies
        'evasion_cookie': { name: 'Evasion Cookie', value: 0.40, category: 'Cookies' },
        'ferocity_cookie': { name: 'Ferocity Cookie', value: 0.50, category: 'Cookies' },
        'cockrage_cookie': { name: 'Cockrage Cookie', value: 0.50, category: 'Cookies' },
        'vitality_cookie': { name: 'Vitality Cookie', value: 0.68, category: 'Cookies' },
        'speed_cookie': { name: 'Speed Cookie', value: 0.70, category: 'Cookies' },
        'defense_cookie': { name: 'Defense Cookie', value: 1.08, category: 'Cookies' },
        'attack_cookie': { name: 'Attack Cookie', value: 1.18, category: 'Cookies' },
        'ultimate_cookie': { name: 'Ultimate Cookie', value: 7.78, category: 'Cookies' },
        // Crystals
        'red_crystal': { name: 'Red Crystal', value: 0.40, category: 'Crystals' },
        'blue_crystal': { name: 'Blue Crystal', value: 1.14, category: 'Crystals' },
        // Special Items
        'ambrosia': { name: 'Ambrosia', value: 8.70, category: 'Special Items' }
    };
    
    // Track if we've successfully loaded CSV data
    let hasCSVData = false;
    
    // Initialize the calculator
    initializeCalculator();
    
    // Populate the initial resource dropdown
    populateResourceDropdown(document.querySelector('.resource-select'));
    
    /**
     * Initialize the calculator
     */
    async function initializeCalculator() {
        console.log('🚀 Initializing Sabong Saga Resource Calculator...');
        
        // Load RON price and set up periodic updates
        await fetchRonPrice();
        
        // Set up periodic updates every 5 minutes
        setInterval(fetchRonPrice, 300000); // 5 minutes
        
        // Load resource data from CSV file
        console.log('📊 Loading resource data from CSV file...');
        const csvDataLoaded = await loadResourcesFromCSV();
        
        if (!csvDataLoaded) {
            console.log('📊 Using default resource values');
            updateApiStatus('⚠️ Using default pricing - CSV file not found');
        }
        
        console.log('✅ Calculator initialized successfully');
    }
    
    // Add event listener for the "Add Another Resource" button
    addResourceBtn.addEventListener('click', addResourceRow);
    
    /**
     * Loads resource data from CSV file
     */
    async function loadResourcesFromCSV() {
        try {
            console.log('📁 Loading resource data from CSV file...');
            
            const response = await fetch('./sabong_saga_resources.csv');
            
            if (!response.ok) {
                console.log('📁 CSV file not found, using default values');
                return false;
            }
            
            const csvText = await response.text();
            const lines = csvText.split('\n').filter(line => line.trim());
            
            if (lines.length <= 1) {
                console.log('📁 CSV file is empty or has no data rows');
                return false;
            }
            
            // Skip header row and process data
            const dataLines = lines.slice(1);
            let updatedCount = 0;
            
            // Clear existing resources to replace with CSV data
            Object.keys(sabongSagaResources).forEach(key => {
                delete sabongSagaResources[key];
            });
            
            dataLines.forEach(line => {
                const [name, price, category] = line.split(',').map(item => item.trim().replace(/"/g, ''));
                
                if (name && price && !isNaN(parseFloat(price))) {
                    const resourceKey = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                    
                    sabongSagaResources[resourceKey] = {
                        name: name,
                        value: parseFloat(price),
                        category: category || 'General'
                    };
                    
                    updatedCount++;
                }
            });
            
            console.log(`✅ Loaded ${updatedCount} resources from CSV file`);
            hasCSVData = true;
            updateApiStatus(`✅ Loaded ${updatedCount} resources from Excel/CSV file`);
            
            // Update all dropdowns with new data
            updateResourceDropdowns();
            
            return true;
            
        } catch (error) {
            console.error('❌ Error loading CSV file:', error);
            return false;
        }
    }
    

    
    /**
     * Categorizes a resource based on its name
     * @param {string} name - Resource name
     * @returns {string} - Category
     */
    function categorizeResource(name) {
        const nameLower = name.toLowerCase();
        
        if (nameLower.includes('feather')) return 'Core Game Resources';
        if (nameLower.includes('token') || nameLower.includes('cock')) return 'Core Game Resources';
        if (nameLower.includes('corn')) return 'Core Game Resources';
        if (nameLower.includes('cookie') || nameLower.includes('treat')) return 'Crafted Food Items';
        if (nameLower.includes('material') || nameLower.includes('essence')) return 'Battle & Crafting Materials';
        if (nameLower.includes('enhancer') || nameLower.includes('potion') || nameLower.includes('charm')) return 'Enhanced Categories';
        if (nameLower.includes('nectar') || nameLower.includes('premium')) return 'Crafted Food Items';
        
        return 'Enhanced Categories'; // Default category
    }
    
    /**
     * Updates all resource dropdowns with current resources
     */
    function updateResourceDropdowns() {
        const selects = document.querySelectorAll('.resource-select');
        selects.forEach(select => {
            const currentValue = select.value;
            
            // Clear and repopulate options
            select.innerHTML = '<option value="">Select a resource...</option>';
            
            // Group resources by category
            const categories = {};
            Object.entries(sabongSagaResources).forEach(([key, resource]) => {
                if (!categories[resource.category]) {
                    categories[resource.category] = [];
                }
                categories[resource.category].push({ key, resource });
            });
            
            // Add options grouped by category
            Object.entries(categories).forEach(([category, resources]) => {
                const optgroup = document.createElement('optgroup');
                optgroup.label = category;
                
                resources.forEach(({ key, resource }) => {
                    const option = document.createElement('option');
                    option.value = key;
                    option.textContent = resource.name;
                    optgroup.appendChild(option);
                });
                
                select.appendChild(optgroup);
            });
            
            // Restore previous selection if it still exists
            if (currentValue && sabongSagaResources[currentValue]) {
                select.value = currentValue;
            }
        });
    }
    
    /**
     * Finds the resource key that matches the given name
     * @param {string} name - Resource name to match
     * @returns {string|null} - Matching resource key or null
     */
    function findResourceKey(name) {
        const normalizedName = name.toLowerCase().trim();
        
        for (const [key, resource] of Object.entries(sabongSagaResources)) {
            const resourceName = resource.name.toLowerCase();
            if (resourceName.includes(normalizedName) || normalizedName.includes(resourceName)) {
                return key;
            }
        }
        
        return null;
    }
    
    /**
     * Updates API status message in the UI
     */
    function updateApiStatus(message) {
        const statusElement = document.querySelector('.api-note');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }
    
    /**
     * Updates displayed resource values in the UI
     */
    function updateDisplayedValues() {
        console.log('🔄 Updating displayed values in UI...');
        
        // Find all resource rows and update displayed values
        const resourceRows = document.querySelectorAll('.resource-row');
        
        resourceRows.forEach(row => {
            const selectElement = row.querySelector('.resource-select');
            const valueInput = row.querySelector('.resource-value');
            
            // Only update if a Sabong Saga resource is selected
            if (selectElement.value && selectElement.value !== 'custom') {
                const resourceKey = selectElement.value;
                if (sabongSagaResources[resourceKey]) {
                    const newValue = sabongSagaResources[resourceKey].value;
                    valueInput.value = newValue;
                    console.log(`📊 Updated UI for ${resourceKey}: ${newValue} RON`);
                    
                    // Trigger calculation update
                    updateRowTotal(row);
                }
            }
        });
        
        // Update grand total
        updateGrandTotal();
        console.log('✅ UI update complete');
    }
    
    /**
     * Populates a resource dropdown with Sabong Saga resources
     * @param {HTMLElement} selectElement - The select element to populate
     */
    function populateResourceDropdown(selectElement) {
        // Clear existing options
        selectElement.innerHTML = '';
        
        // Add default options
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Select a resource...';
        selectElement.appendChild(defaultOption);
        
        const customOption = document.createElement('option');
        customOption.value = 'custom';
        customOption.textContent = 'Custom Resource';
        selectElement.appendChild(customOption);
        
        // Add Sabong Saga resources
        for (const [key, resource] of Object.entries(sabongSagaResources)) {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = resource.name;
            selectElement.appendChild(option);
        }
    }
    
    // Add event listener to the container for event delegation
    resourceInputs.addEventListener('click', function(event) {
        // Check if the clicked element is a remove button
        if (event.target.classList.contains('remove-btn')) {
            removeResourceRow(event.target.closest('.resource-row'));
        }
    });
    
    // Add event listener for the refresh price button
    const refreshPriceBtn = document.getElementById('refresh-price-btn');
    if (refreshPriceBtn) {
        refreshPriceBtn.addEventListener('click', fetchRonPrice);
    }
    
    // Add event listener for currency selector
    currencySelectorElement.addEventListener('change', function() {
        currencyLabelElement.textContent = this.value;
        console.log(`🔄 Currency changed to: ${this.value}`);
        console.log(`💰 Current RON Price USD: ${currentRonPriceUSD}`);
        console.log(`💰 Current RON Price PHP: ${currentRonPricePHP}`);
        
        // Update the RON price display with the new currency
        updateRonPriceDisplay();
        
        // Update the converted total with the new currency
        updateGrandTotal();
    });
    
    // API key functionality removed - now using Moralis API directly
    
    // Add event listener for input changes to recalculate totals
    resourceInputs.addEventListener('input', function(event) {
        if (event.target.classList.contains('resource-value') || 
            event.target.classList.contains('resource-quantity')) {
            // Security: Validate numeric inputs in real-time
            const validatedValue = validateNumericInput(event.target.value, 0, 1000000);
            if (validatedValue === null && event.target.value !== '') {
                event.target.setCustomValidity('Please enter a valid number between 0 and 1,000,000');
            } else {
                event.target.setCustomValidity('');
            }
            updateRowTotal(event.target.closest('.resource-row'));
            updateGrandTotal();
        } else if (event.target.classList.contains('resource-name')) {
            // Security: Validate and sanitize resource names
            const sanitizedName = sanitizeInput(event.target.value);
            if (event.target.value !== sanitizedName) {
                event.target.value = sanitizedName;
            }
            if (!validateResourceName(event.target.value) && event.target.value !== '') {
                event.target.setCustomValidity('Resource name must be 1-100 characters and contain no special characters');
            } else {
                event.target.setCustomValidity('');
            }
            updateRowTotal(event.target.closest('.resource-row'));
            updateGrandTotal();
        }
    });
    
    // Add event listener for resource selection changes
    resourceInputs.addEventListener('change', function(event) {
        if (event.target.classList.contains('resource-select')) {
            const row = event.target.closest('.resource-row');
            const resourceNameInput = row.querySelector('.resource-name');
            const resourceValueInput = row.querySelector('.resource-value');
            
            const selectedValue = event.target.value;
            
            if (selectedValue === 'custom') {
                // Enable custom resource input
                resourceNameInput.disabled = false;
                resourceNameInput.value = '';
                resourceValueInput.value = '';
                resourceNameInput.style.display = 'block';
            } else if (selectedValue === '') {
                // Reset fields
                resourceNameInput.disabled = false;
                resourceNameInput.value = '';
                resourceValueInput.value = '';
                resourceNameInput.style.display = 'block';
            } else {
                // Set values from predefined resources
                const resource = sabongSagaResources[selectedValue];
                if (resource) {
                    // Security: Sanitize resource data
                    resourceNameInput.value = sanitizeInput(resource.name);
                    const validatedValue = validateNumericInput(resource.value, 0, 1000000);
                    resourceValueInput.value = validatedValue !== null ? validatedValue : 0;
                    resourceNameInput.disabled = true;
                    resourceNameInput.style.display = 'none';
                }
            }
            
            updateRowTotal(row);
            updateGrandTotal();
        }
    });
    
    // Initialize the first row's event listeners
    initializeRow(resourceInputs.querySelector('.resource-row'));
    
    /**
     * Adds a new resource row to the calculator
     */
    function addResourceRow() {
        const newRow = document.createElement('div');
        newRow.className = 'resource-row';
        
        newRow.innerHTML = `
            <div class="resource-name-container">
                <select class="resource-select"></select>
                <input type="text" class="resource-name" placeholder="Resource name (e.g., Shards)">
            </div>
            <input type="number" class="resource-value" placeholder="Value per unit in RON" step="0.01" min="0">
            <input type="number" class="resource-quantity" placeholder="Quantity" min="0">
            <span class="resource-total">0.00 RON</span>
            <button class="remove-btn" title="Remove resource">X</button>
        `;
        
        resourceInputs.appendChild(newRow);
        
        // Populate the dropdown in the new row
        populateResourceDropdown(newRow.querySelector('.resource-select'));
        
        initializeRow(newRow);
    }
    
    /**
     * Removes a resource row from the calculator
     * @param {HTMLElement} row - The row to remove
     */
    function removeResourceRow(row) {
        // Don't remove if it's the only row
        if (resourceInputs.children.length > 1) {
            row.remove();
            updateGrandTotal();
        } else {
            // If it's the last row, just clear the inputs
            const inputs = row.querySelectorAll('input');
            inputs.forEach(input => input.value = '');
            updateRowTotal(row);
            updateGrandTotal();
        }
    }
    
    /**
     * Initializes a row with event listeners
     * @param {HTMLElement} row - The row to initialize
     */
    function initializeRow(row) {
        const valueInput = row.querySelector('.resource-value');
        const quantityInput = row.querySelector('.resource-quantity');
        const nameInput = row.querySelector('.resource-name');
        const selectInput = row.querySelector('.resource-select');
        
        // Add input event listeners
        valueInput.addEventListener('input', () => {
            updateRowTotal(row);
            updateGrandTotal();
        });
        
        quantityInput.addEventListener('input', () => {
            updateRowTotal(row);
            updateGrandTotal();
        });
        
        nameInput.addEventListener('input', () => {
            updateRowTotal(row);
            updateGrandTotal();
        });
        
        // Add select change listener
        selectInput.addEventListener('change', () => {
            const selectedValue = selectInput.value;
            
            if (selectedValue === 'custom') {
                // Enable custom resource input
                nameInput.disabled = false;
                nameInput.value = '';
                valueInput.value = '';
                nameInput.style.display = 'block';
            } else if (selectedValue === '') {
                // Reset fields
                nameInput.disabled = false;
                nameInput.value = '';
                valueInput.value = '';
                nameInput.style.display = 'block';
            } else {
                // Set values from predefined resources
                const resource = sabongSagaResources[selectedValue];
                nameInput.value = resource.name;
                valueInput.value = resource.value;
                nameInput.disabled = true;
                nameInput.style.display = 'none';
            }
            
            updateRowTotal(row);
            updateGrandTotal();
        });
    }
    
    /**
     * Updates the total for a specific row
     * @param {HTMLElement} row - The row to update
     */
    function updateRowTotal(row) {
        const valueInput = row.querySelector('.resource-value');
        const quantityInput = row.querySelector('.resource-quantity');
        const totalElement = row.querySelector('.resource-total');
        
        // Security: Validate numeric inputs
        const value = validateNumericInput(valueInput.value, 0, 1000000) || 0;
        const quantity = validateNumericInput(quantityInput.value, 0, 1000000) || 0;
        const total = value * quantity;
        
        // Security: Sanitize output
        totalElement.textContent = sanitizeInput(total.toFixed(2) + ' RON');
    }
    
    /**
     * Updates the grand total by summing all row totals
     */
    function updateGrandTotal() {
        let grandTotal = 0;
        const totalElements = document.querySelectorAll('.resource-total');
        
        totalElements.forEach(element => {
            // Extract the numeric part from the text content (remove ' RON')
            const valueText = element.textContent.replace(' RON', '');
            grandTotal += parseFloat(valueText) || 0;
        });
        
        grandTotalElement.textContent = grandTotal.toFixed(2) + ' RON';
        
        // Update converted value if we have a valid RON price
        const selectedCurrency = currencySelectorElement.value;
        let convertedValue;
        let currencySymbol;
        
        if (selectedCurrency === 'USD' && currentRonPriceUSD > 0) {
            convertedValue = grandTotal * currentRonPriceUSD;
            currencySymbol = '$';
            convertedTotalElement.textContent = currencySymbol + convertedValue.toFixed(2);
        } else if (selectedCurrency === 'PHP' && currentRonPricePHP > 0) {
            convertedValue = grandTotal * currentRonPricePHP;
            currencySymbol = '₱';
            convertedTotalElement.textContent = currencySymbol + convertedValue.toFixed(2);
        }
    }
    
    /**
     * Fetch RON price from CoinGecko API
     */
    async function fetchRonPrice() {
        try {
            console.log('🔄 Fetching RON price from CoinGecko...');
            
            // Fetch RON price in both USD and PHP
            const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ronin&vs_currencies=usd,php');
            
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            
            if (data && data.ronin) {
                if (data.ronin.usd) {
                    currentRonPriceUSD = data.ronin.usd;
                    console.log(`✅ RON price updated (USD): $${currentRonPriceUSD}`);
                }
                
                if (data.ronin.php) {
                    currentRonPricePHP = data.ronin.php;
                    console.log(`✅ RON price updated (PHP): ₱${currentRonPricePHP}`);
                }
                
                // Update the display after fetching new prices
                updateRonPriceDisplay();
                
                // Fetch live USD to PHP exchange rate from CoinGecko
                try {
                    const exchangeResponse = await fetch('https://api.coingecko.com/api/v3/exchange_rates');
                    if (exchangeResponse.ok) {
                        const exchangeData = await exchangeResponse.json();
                        if (exchangeData && exchangeData.rates && exchangeData.rates.php) {
                            phpToUsdRate = exchangeData.rates.php.value;
                            console.log(`✅ Live USD to PHP rate updated: ₱${phpToUsdRate} per $1`);
                        }
                    } else {
                        // Fallback: Calculate PHP rate from the RON prices we already have
                        if (currentRonPriceUSD > 0 && currentRonPricePHP > 0) {
                            phpToUsdRate = currentRonPricePHP / currentRonPriceUSD;
                            console.log(`✅ Calculated USD to PHP rate from RON prices: ₱${phpToUsdRate} per $1`);
                        }
                    }
                } catch (exchangeError) {
                    console.error('Error fetching live exchange rate:', exchangeError);
                    // Fallback: Calculate from RON prices
                    if (currentRonPriceUSD > 0 && currentRonPricePHP > 0) {
                        phpToUsdRate = currentRonPricePHP / currentRonPriceUSD;
                        console.log(`✅ Fallback: Calculated USD to PHP rate: ₱${phpToUsdRate} per $1`);
                    }
                }
                
                // Update the RON price display based on current currency selection
                updateRonPriceDisplay();
                updateGrandTotal();
            } else {
                throw new Error('Invalid response format');
            }
        } catch (error) {
            console.error('❌ Error fetching RON price:', error);
            // Keep the current price if fetch fails
        }
    }
    
    /**
     * Updates the RON price display based on selected currency
     */
    function updateRonPriceDisplay() {
        const currencySelector = document.getElementById('currency-selector');
        const selectedCurrency = currencySelector ? currencySelector.value : 'USD';
        
        console.log(`🎯 updateRonPriceDisplay called - Currency: ${selectedCurrency}`);
        console.log(`💵 USD Price: ${currentRonPriceUSD}, PHP Price: ${currentRonPricePHP}`);
        
        if (ronPriceElement) {
            if (selectedCurrency === 'PHP') {
                const displayValue = `₱${currentRonPricePHP.toFixed(4)}`;
                console.log(`🇵🇭 Setting PHP display: ${displayValue}`);
                ronPriceElement.textContent = displayValue;
            } else {
                const displayValue = `$${currentRonPriceUSD.toFixed(4)}`;
                console.log(`🇺🇸 Setting USD display: ${displayValue}`);
                ronPriceElement.textContent = displayValue;
            }
        } else {
            console.error('❌ ronPriceElement not found!');
        }
    }
    

 
});