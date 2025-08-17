class CurrencyConverter {
    constructor() {
        this.apiKey = 'fca_live_your_api_key_here'; // You'll need to get a free API key
        this.baseUrl = 'https://api.freecurrencyapi.com/v1/latest';
        this.fallbackUrl = 'https://api.exchangerate-api.com/v4/latest/';
        this.currenciesUrl = 'https://api.exchangerate-api.com/v4/latest/USD'; // For getting all currencies
        this.cache = new Map();
        this.cacheExpiry = 60 * 60 * 1000; // 1 hour cache
        this.allCurrencies = new Map(); // Store all available currencies

        this.initializeElements();
        this.attachEventListeners();
        this.loadAllCurrencies().then(() => {
            this.loadPopularRates();
            this.performInitialConversion();
        });
    }

    initializeElements() {
        this.amountInput = document.getElementById('amount');
        this.fromCurrency = document.getElementById('fromCurrency');
        this.toCurrency = document.getElementById('toCurrency');
        this.convertBtn = document.getElementById('convertBtn');
        this.swapBtn = document.getElementById('swapBtn');
        this.resultSection = document.getElementById('resultSection');
        this.resultAmount = document.getElementById('resultAmount');
        this.resultCurrency = document.getElementById('resultCurrency');
        this.exchangeRate = document.getElementById('exchangeRate');
        this.lastUpdated = document.getElementById('lastUpdated');
        this.loading = document.getElementById('loading');
        this.errorMessage = document.getElementById('errorMessage');
        this.popularRates = document.getElementById('popularRates');
    }

    attachEventListeners() {
        this.convertBtn.addEventListener('click', () => this.convertCurrency());
        this.swapBtn.addEventListener('click', () => this.swapCurrencies());
        this.amountInput.addEventListener('input', () => this.debounceConversion());
        this.fromCurrency.addEventListener('change', () => this.convertCurrency());
        this.toCurrency.addEventListener('change', () => this.convertCurrency());

        // Enter key support
        this.amountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.convertCurrency();
            }
        });
    }

    async loadAllCurrencies() {
        try {
            // Fetch all available currencies from the API
            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = await response.json();

            if (data.rates) {
                // Create a comprehensive currency list with names
                const currencyNames = {
                    'USD': 'US Dollar', 'EUR': 'Euro', 'GBP': 'British Pound', 'JPY': 'Japanese Yen',
                    'AUD': 'Australian Dollar', 'CAD': 'Canadian Dollar', 'CHF': 'Swiss Franc', 'CNY': 'Chinese Yuan',
                    'INR': 'Indian Rupee', 'KRW': 'South Korean Won', 'MXN': 'Mexican Peso', 'SGD': 'Singapore Dollar',
                    'NZD': 'New Zealand Dollar', 'NOK': 'Norwegian Krone', 'SEK': 'Swedish Krona', 'DKK': 'Danish Krone',
                    'PLN': 'Polish Zloty', 'CZK': 'Czech Koruna', 'HUF': 'Hungarian Forint', 'RUB': 'Russian Ruble',
                    'BRL': 'Brazilian Real', 'ZAR': 'South African Rand', 'TRY': 'Turkish Lira', 'ILS': 'Israeli Shekel',
                    'THB': 'Thai Baht', 'MYR': 'Malaysian Ringgit', 'PHP': 'Philippine Peso', 'IDR': 'Indonesian Rupiah',
                    'VND': 'Vietnamese Dong', 'AED': 'UAE Dirham', 'SAR': 'Saudi Riyal', 'QAR': 'Qatari Riyal',
                    'KWD': 'Kuwaiti Dinar', 'BHD': 'Bahraini Dinar', 'OMR': 'Omani Rial', 'JOD': 'Jordanian Dinar',
                    'LBP': 'Lebanese Pound', 'EGP': 'Egyptian Pound', 'MAD': 'Moroccan Dirham', 'TND': 'Tunisian Dinar',
                    'DZD': 'Algerian Dinar', 'LYD': 'Libyan Dinar', 'ETB': 'Ethiopian Birr', 'KES': 'Kenyan Shilling',
                    'UGX': 'Ugandan Shilling', 'TZS': 'Tanzanian Shilling', 'GHS': 'Ghanaian Cedi', 'NGN': 'Nigerian Naira',
                    'XOF': 'West African CFA Franc', 'XAF': 'Central African CFA Franc', 'BWP': 'Botswana Pula',
                    'NAD': 'Namibian Dollar', 'MUR': 'Mauritian Rupee', 'SCR': 'Seychellois Rupee', 'MGA': 'Malagasy Ariary',
                    'AOA': 'Angolan Kwanza', 'CDF': 'Congolese Franc', 'ZMW': 'Zambian Kwacha', 'MWK': 'Malawian Kwacha',
                    'RWF': 'Rwandan Franc', 'BIF': 'Burundian Franc', 'DJF': 'Djiboutian Franc', 'SOS': 'Somali Shilling',
                    'ERN': 'Eritrean Nakfa', 'CVE': 'Cape Verdean Escudo', 'GMD': 'Gambian Dalasi', 'GNF': 'Guinean Franc',
                    'LRD': 'Liberian Dollar', 'SLE': 'Sierra Leonean Leone', 'STN': 'São Tomé and Príncipe Dobra',
                    'COP': 'Colombian Peso', 'PEN': 'Peruvian Sol', 'CLP': 'Chilean Peso', 'UYU': 'Uruguayan Peso',
                    'PYG': 'Paraguayan Guarani', 'BOB': 'Bolivian Boliviano', 'VES': 'Venezuelan Bolívar', 'GYD': 'Guyanese Dollar',
                    'SRD': 'Surinamese Dollar', 'TTD': 'Trinidad and Tobago Dollar', 'JMD': 'Jamaican Dollar', 'BBD': 'Barbadian Dollar',
                    'BSD': 'Bahamian Dollar', 'BZD': 'Belize Dollar', 'GTQ': 'Guatemalan Quetzal', 'HNL': 'Honduran Lempira',
                    'NIO': 'Nicaraguan Córdoba', 'CRC': 'Costa Rican Colón', 'PAB': 'Panamanian Balboa', 'DOP': 'Dominican Peso',
                    'HTG': 'Haitian Gourde', 'CUP': 'Cuban Peso', 'XCD': 'East Caribbean Dollar', 'AWG': 'Aruban Florin',
                    'ANG': 'Netherlands Antillean Guilder', 'KYD': 'Cayman Islands Dollar', 'BMD': 'Bermudian Dollar',
                    'FKP': 'Falkland Islands Pound', 'GIP': 'Gibraltar Pound', 'SHP': 'Saint Helena Pound', 'JEP': 'Jersey Pound',
                    'GGP': 'Guernsey Pound', 'IMP': 'Isle of Man Pound', 'ISK': 'Icelandic Króna', 'RON': 'Romanian Leu',
                    'BGN': 'Bulgarian Lev', 'HRK': 'Croatian Kuna', 'RSD': 'Serbian Dinar', 'BAM': 'Bosnia-Herzegovina Convertible Mark',
                    'MKD': 'Macedonian Denar', 'ALL': 'Albanian Lek', 'MDL': 'Moldovan Leu', 'UAH': 'Ukrainian Hryvnia',
                    'BYN': 'Belarusian Ruble', 'GEL': 'Georgian Lari', 'AMD': 'Armenian Dram', 'AZN': 'Azerbaijani Manat',
                    'KZT': 'Kazakhstani Tenge', 'UZS': 'Uzbekistani Som', 'KGS': 'Kyrgystani Som', 'TJS': 'Tajikistani Somoni',
                    'TMT': 'Turkmenistani Manat', 'AFN': 'Afghan Afghani', 'PKR': 'Pakistani Rupee', 'LKR': 'Sri Lankan Rupee',
                    'BDT': 'Bangladeshi Taka', 'BTN': 'Bhutanese Ngultrum', 'MVR': 'Maldivian Rufiyaa', 'NPR': 'Nepalese Rupee',
                    'MMK': 'Myanmar Kyat', 'LAK': 'Laotian Kip', 'KHR': 'Cambodian Riel', 'BND': 'Brunei Dollar',
                    'TWD': 'Taiwan New Dollar', 'HKD': 'Hong Kong Dollar', 'MOP': 'Macanese Pataca', 'MNT': 'Mongolian Tugrik',
                    'KPW': 'North Korean Won', 'FJD': 'Fijian Dollar', 'PGK': 'Papua New Guinean Kina', 'SBD': 'Solomon Islands Dollar',
                    'VUV': 'Vanuatu Vatu', 'WST': 'Samoan Tala', 'TOP': 'Tongan Paʻanga', 'TVD': 'Tuvaluan Dollar',
                    'KID': 'Kiribati Dollar', 'NRU': 'Nauruan Dollar', 'CKD': 'Cook Islands Dollar', 'NUD': 'Niue Dollar',
                    'PND': 'Pitcairn Islands Dollar', 'SHP': 'Saint Helena Pound', 'TKD': 'Tokelauan Dollar'
                };

                // Store all currencies
                Object.keys(data.rates).forEach(code => {
                    const name = currencyNames[code] || code;
                    this.allCurrencies.set(code, name);
                });

                // Add USD as base currency
                this.allCurrencies.set('USD', 'US Dollar');

                // Populate the dropdowns
                this.populateCurrencyDropdowns();
            }
        } catch (error) {
            console.error('Error loading currencies:', error);
            // Fallback to existing currencies if API fails
            this.populateDefaultCurrencies();
        }
    }

    populateCurrencyDropdowns() {
        // Clear existing options
        this.fromCurrency.innerHTML = '';
        this.toCurrency.innerHTML = '';

        // Sort currencies alphabetically by code
        const sortedCurrencies = Array.from(this.allCurrencies.entries()).sort((a, b) => a[0].localeCompare(b[0]));

        // Store sorted currencies for search functionality
        this.sortedCurrencies = sortedCurrencies;

        // Populate both dropdowns
        this.populateDropdownOptions(this.fromCurrency, sortedCurrencies);
        this.populateDropdownOptions(this.toCurrency, sortedCurrencies);

        // Set default selections
        this.fromCurrency.value = 'USD';
        this.toCurrency.value = 'EUR';

        // Add search functionality
        this.addSearchFunctionality();
    }

    populateDropdownOptions(selectElement, currencies) {
        currencies.forEach(([code, name]) => {
            const option = new Option(`${code} - ${name}`, code);
            selectElement.appendChild(option);
        });
    }

    addSearchFunctionality() {
        // Create search containers for both dropdowns
        this.createSearchableDropdown(this.fromCurrency, 'fromCurrency');
        this.createSearchableDropdown(this.toCurrency, 'toCurrency');
    }

    createSearchableDropdown(selectElement, elementId) {
        const container = selectElement.parentElement;

        // Create search input
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'currency-search';
        searchInput.placeholder = 'Search currencies...';
        searchInput.id = `${elementId}Search`;

        // Create dropdown container
        const dropdownContainer = document.createElement('div');
        dropdownContainer.className = 'currency-dropdown';
        dropdownContainer.id = `${elementId}Dropdown`;

        // Create selected value display
        const selectedDisplay = document.createElement('div');
        selectedDisplay.className = 'currency-selected';
        selectedDisplay.id = `${elementId}Selected`;
        selectedDisplay.textContent = selectElement.options[selectElement.selectedIndex]?.text || 'Select currency';

        // Hide original select
        selectElement.style.display = 'none';

        // Insert new elements
        container.insertBefore(selectedDisplay, selectElement);
        container.insertBefore(searchInput, selectElement);
        container.insertBefore(dropdownContainer, selectElement);

        // Initially hide search input and dropdown
        searchInput.style.display = 'none';
        dropdownContainer.style.display = 'none';

        // Add event listeners
        this.addDropdownEventListeners(selectElement, searchInput, dropdownContainer, selectedDisplay, elementId);
    }

    addDropdownEventListeners(selectElement, searchInput, dropdownContainer, selectedDisplay, elementId) {
        // Show search when clicking on selected display
        selectedDisplay.addEventListener('click', () => {
            this.showDropdown(searchInput, dropdownContainer, selectElement);
        });

        // Search functionality
        searchInput.addEventListener('input', (e) => {
            this.filterCurrencies(e.target.value, dropdownContainer, selectElement, elementId);
        });

        // Hide dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest(`.currency-select`)) {
                this.hideDropdown(searchInput, dropdownContainer);
            }
        });

        // Handle escape key
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideDropdown(searchInput, dropdownContainer);
            }
        });
    }

    showDropdown(searchInput, dropdownContainer, selectElement) {
        searchInput.style.display = 'block';
        dropdownContainer.style.display = 'block';
        searchInput.focus();

        // Populate dropdown with all currencies initially
        this.populateDropdownList(dropdownContainer, this.sortedCurrencies, selectElement);
    }

    hideDropdown(searchInput, dropdownContainer) {
        searchInput.style.display = 'none';
        dropdownContainer.style.display = 'none';
        searchInput.value = '';
    }

    filterCurrencies(searchTerm, dropdownContainer, selectElement, elementId) {
        const filtered = this.sortedCurrencies.filter(([code, name]) => {
            const searchLower = searchTerm.toLowerCase();
            return code.toLowerCase().includes(searchLower) ||
                   name.toLowerCase().includes(searchLower);
        });

        this.populateDropdownList(dropdownContainer, filtered, selectElement);
    }

    populateDropdownList(container, currencies, selectElement) {
        container.innerHTML = '';

        currencies.forEach(([code, name]) => {
            const item = document.createElement('div');
            item.className = 'currency-item';
            item.textContent = `${code} - ${name}`;
            item.dataset.value = code;

            // Highlight if currently selected
            if (selectElement.value === code) {
                item.classList.add('selected');
            }

            item.addEventListener('click', () => {
                this.selectCurrency(selectElement, code, `${code} - ${name}`);
            });

            container.appendChild(item);
        });

        // Show "No results" if empty
        if (currencies.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'currency-item no-results';
            noResults.textContent = 'No currencies found';
            container.appendChild(noResults);
        }
    }

    selectCurrency(selectElement, value, displayText) {
        selectElement.value = value;

        // Update display
        const selectedDisplay = document.getElementById(`${selectElement.id}Selected`);
        if (selectedDisplay) {
            selectedDisplay.textContent = displayText;
        }

        // Hide dropdown
        const searchInput = document.getElementById(`${selectElement.id}Search`);
        const dropdownContainer = document.getElementById(`${selectElement.id}Dropdown`);
        this.hideDropdown(searchInput, dropdownContainer);

        // Trigger conversion
        if (this.amountInput.value > 0) {
            this.convertCurrency();
        }
    }

    populateDefaultCurrencies() {
        // Fallback currency list if API fails
        const defaultCurrencies = [
            ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['JPY', 'Japanese Yen'],
            ['AUD', 'Australian Dollar'], ['CAD', 'Canadian Dollar'], ['CHF', 'Swiss Franc'], ['CNY', 'Chinese Yuan'],
            ['INR', 'Indian Rupee'], ['KRW', 'South Korean Won'], ['MXN', 'Mexican Peso'], ['SGD', 'Singapore Dollar'],
            ['NZD', 'New Zealand Dollar'], ['NOK', 'Norwegian Krone'], ['SEK', 'Swedish Krona'], ['DKK', 'Danish Krone'],
            ['PLN', 'Polish Zloty'], ['CZK', 'Czech Koruna'], ['HUF', 'Hungarian Forint'], ['RUB', 'Russian Ruble'],
            ['BRL', 'Brazilian Real'], ['ZAR', 'South African Rand'], ['TRY', 'Turkish Lira'], ['ILS', 'Israeli Shekel'],
            ['THB', 'Thai Baht'], ['MYR', 'Malaysian Ringgit'], ['PHP', 'Philippine Peso'], ['IDR', 'Indonesian Rupiah']
        ];

        defaultCurrencies.forEach(([code, name]) => {
            this.allCurrencies.set(code, name);
        });

        this.populateCurrencyDropdowns();
    }

    debounceConversion() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            if (this.amountInput.value > 0) {
                this.convertCurrency();
            }
        }, 500);
    }

    async getExchangeRates(baseCurrency) {
        const cacheKey = `rates_${baseCurrency}`;
        const cached = this.cache.get(cacheKey);
        
        if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
            return cached.data;
        }

        try {
            // Try primary API first (FreeCurrencyAPI)
            let response = await fetch(`${this.fallbackUrl}${baseCurrency}`);
            
            if (!response.ok) {
                throw new Error('Primary API failed');
            }
            
            const data = await response.json();
            
            if (data.rates) {
                const cacheData = {
                    data: data,
                    timestamp: Date.now()
                };
                this.cache.set(cacheKey, cacheData);
                return data;
            }
            
            throw new Error('Invalid response format');
            
        } catch (error) {
            console.error('Error fetching exchange rates:', error);
            
            // Try alternative free API
            try {
                const response = await fetch(`https://api.fxratesapi.com/latest?base=${baseCurrency}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.rates) {
                        const cacheData = {
                            data: data,
                            timestamp: Date.now()
                        };
                        this.cache.set(cacheKey, cacheData);
                        return data;
                    }
                }
            } catch (fallbackError) {
                console.error('Fallback API also failed:', fallbackError);
            }
            
            throw new Error('Unable to fetch exchange rates from any source');
        }
    }

    async convertCurrency() {
        const amount = parseFloat(this.amountInput.value);
        const from = this.fromCurrency.value;
        const to = this.toCurrency.value;

        if (!amount || amount <= 0) {
            this.hideAllMessages();
            return;
        }

        if (from === to) {
            this.displayResult(amount, to, 1, new Date());
            return;
        }

        this.showLoading();

        try {
            const data = await this.getExchangeRates(from);
            const rate = data.rates[to];
            
            if (!rate) {
                throw new Error(`Exchange rate not available for ${to}`);
            }

            const convertedAmount = amount * rate;
            this.displayResult(convertedAmount, to, rate, new Date(data.date || Date.now()));
            
        } catch (error) {
            console.error('Conversion error:', error);
            this.showError();
        }
    }

    displayResult(amount, currency, rate, lastUpdate) {
        this.hideAllMessages();
        
        this.resultAmount.textContent = this.formatNumber(amount);
        this.resultCurrency.textContent = currency;
        
        const fromCurrency = this.fromCurrency.value;
        const inputAmount = parseFloat(this.amountInput.value);
        
        this.exchangeRate.textContent = `${inputAmount} ${fromCurrency} = ${this.formatNumber(amount)} ${currency}`;
        this.lastUpdated.textContent = `Last updated: ${this.formatDate(lastUpdate)}`;
        
        this.resultSection.classList.add('show');
    }

    showLoading() {
        this.hideAllMessages();
        this.loading.classList.add('show');
    }

    showError() {
        this.hideAllMessages();
        this.errorMessage.classList.add('show');
    }

    hideAllMessages() {
        this.resultSection.classList.remove('show');
        this.loading.classList.remove('show');
        this.errorMessage.classList.remove('show');
    }

    swapCurrencies() {
        const fromValue = this.fromCurrency.value;
        const toValue = this.toCurrency.value;

        // Get the display text for both currencies
        const fromText = this.fromCurrency.options[this.fromCurrency.selectedIndex]?.text || '';
        const toText = this.toCurrency.options[this.toCurrency.selectedIndex]?.text || '';

        // Swap the select values
        this.fromCurrency.value = toValue;
        this.toCurrency.value = fromValue;

        // Update the display elements if they exist (for searchable dropdowns)
        const fromDisplay = document.getElementById('fromCurrencySelected');
        const toDisplay = document.getElementById('toCurrencySelected');

        if (fromDisplay && toDisplay) {
            fromDisplay.textContent = toText;
            toDisplay.textContent = fromText;
        }

        if (this.amountInput.value > 0) {
            this.convertCurrency();
        }
    }

    async loadPopularRates() {
        const popularPairs = [
            { from: 'USD', to: 'EUR' },
            { from: 'USD', to: 'GBP' },
            { from: 'USD', to: 'JPY' },
            { from: 'EUR', to: 'GBP' },
            { from: 'USD', to: 'CAD' },
            { from: 'USD', to: 'AUD' }
        ];

        try {
            const data = await this.getExchangeRates('USD');
            
            popularPairs.forEach(pair => {
                const rate = pair.from === 'USD' ? data.rates[pair.to] : (1 / data.rates[pair.from]) * data.rates[pair.to];
                
                if (rate) {
                    const rateCard = this.createRateCard(pair.from, pair.to, rate);
                    this.popularRates.appendChild(rateCard);
                }
            });
            
        } catch (error) {
            console.error('Error loading popular rates:', error);
            this.popularRates.innerHTML = '<p style="text-align: center; color: #999;">Unable to load popular rates</p>';
        }
    }

    createRateCard(from, to, rate) {
        const card = document.createElement('div');
        card.className = 'rate-card';
        card.innerHTML = `
            <div class="rate-pair">${from}/${to}</div>
            <div class="rate-value">${this.formatNumber(rate)}</div>
        `;
        
        card.addEventListener('click', () => {
            this.fromCurrency.value = from;
            this.toCurrency.value = to;
            if (this.amountInput.value > 0) {
                this.convertCurrency();
            }
        });
        
        return card;
    }

    formatNumber(number) {
        if (number >= 1) {
            return new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 4
            }).format(number);
        } else {
            return new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 6
            }).format(number);
        }
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    performInitialConversion() {
        // Perform initial conversion with default values
        setTimeout(() => {
            this.convertCurrency();
        }, 500);
    }
}

// Initialize the currency converter when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CurrencyConverter();
});

// Add some utility functions for enhanced user experience
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for better UX
    const convertButton = document.getElementById('convertBtn');
    convertButton.addEventListener('click', () => {
        setTimeout(() => {
            const resultSection = document.getElementById('resultSection');
            if (resultSection.classList.contains('show')) {
                resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }, 100);
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            document.getElementById('convertBtn').click();
        }
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            document.getElementById('swapBtn').click();
        }
    });

    // Add tooltips for better UX
    const swapBtn = document.getElementById('swapBtn');
    swapBtn.title = 'Swap currencies (Ctrl+S)';

    convertButton.title = 'Convert currency (Ctrl+Enter)';
});
