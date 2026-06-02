// app.js

// ============================================
// ⚠️ REPLACE THESE WITH YOUR DEPLOYED VALUES ⚠️
// ============================================
const CONTRACT_ADDRESS = "0x30b1aD342E16F094D90dC30cd8eE46b8fADFe08c"; // Your deployed contract address here
const CONTRACT_ABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "buyProperty",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "_location",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "_price",
				"type": "uint256"
			}
		],
		"name": "registerProperty",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "verifyProperty",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "admin",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAllPropertyIds",
		"outputs": [
			{
				"internalType": "uint256[]",
				"name": "",
				"type": "uint256[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getOwnershipHistory",
		"outputs": [
			{
				"internalType": "address[]",
				"name": "",
				"type": "address[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getPropertyDetails",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "properties",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "location",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "price",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"internalType": "bool",
				"name": "isVerified",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "propertyIds",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "ownershipHistory",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];
// ============================================

let web3;
let currentAccount = null;
let realEstateContract;

document.addEventListener('DOMContentLoaded', () => {

	// UI Elements
	const connectWalletBtn = document.getElementById('connectWalletBtn');
	const walletAddressDisplay = document.getElementById('walletAddress');
	const refreshBtn = document.getElementById('refreshBtn');
	const propertiesGrid = document.getElementById('propertiesGrid');
	const adminContainer = document.getElementById('adminContainer');

	// Forms
	const registerForm = document.getElementById('registerForm');
	const verifyForm = document.getElementById('verifyForm');
	const buyForm = document.getElementById('buyForm');
	const historyForm = document.getElementById('historyForm');

	// 1. Initialize & Connect Wallet
	async function connectWallet() {
		if (window.ethereum) {
			try {
				// Request account access
				const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
				currentAccount = accounts[0];

				// Initialize Web3 instance
				web3 = new Web3(window.ethereum);

				// Initialize Contract
				realEstateContract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);

				// Update UI & Check Admin
				updateWalletUI();
				await checkAdmin();

				// Load Properties safely
				await loadProperties();

				// Listen for account changes
				window.ethereum.on('accountsChanged', async function (accounts) {
					currentAccount = accounts[0];
					updateWalletUI();
					await checkAdmin();
					loadProperties(); // Refresh properties on account change
				});

			} catch (error) {
				console.error("User denied account access or error occurred:", error);
				alert("Failed to connect wallet.");
			}
		} else {
			alert('Please install MetaMask to use this dApp!');
		}
	}

	function updateWalletUI() {
		if (currentAccount) {
			connectWalletBtn.textContent = "Connected";
			connectWalletBtn.disabled = true;
			walletAddressDisplay.textContent = `${currentAccount.substring(0, 6)}...${currentAccount.substring(38)}`;
		}
	}

	async function checkAdmin() {
		if (!realEstateContract || !currentAccount) return;
		try {
			const adminAddress = await realEstateContract.methods.admin().call();
			if (adminAddress.toLowerCase() === currentAccount.toLowerCase()) {
				adminContainer.style.display = 'block';
			} else {
				adminContainer.style.display = 'none';
			}
		} catch (error) {
			console.error("Failed to check admin status:", error);
		}
	}

	// 2. Load Properties (Core Logic securely fetching and rendering data)
	async function loadProperties() {
		if (!realEstateContract) return;

		try {
			// ALWAYS clear UI before rendering to prevent duplication
			propertiesGrid.innerHTML = '';

			// Fetch all property IDs
			const propertyIds = await realEstateContract.methods.getAllPropertyIds().call();

			// Loop once (NO duplicate rendering)
			for (let i = 0; i < propertyIds.length; i++) {
				const id = propertyIds[i];

				// Fetch details for each ID
				const details = await realEstateContract.methods.getPropertyDetails(id).call();

				// details is a tuple: [id, location, price, owner, isVerified]
				const propId = details[0];
				const propLocation = details[1];
				const propPriceWei = details[2];
				const propOwner = details[3];
				const isVerified = details[4];

				// Convert price logic from Wei to ETH for readability
				const priceEth = web3.utils.fromWei(propPriceWei.toString(), 'ether');

				// Determine badge conditionally
				const history = await realEstateContract.methods.getOwnershipHistory(propId).call();
				let badgeClass = 'pending';
				let badgeText = '⏳ Pending';

				if (history && history.length > 0) {
					const originalOwner = history[0];
					if (originalOwner.toLowerCase() !== propOwner.toLowerCase()) {
						badgeClass = 'sold';
						badgeText = '❌ Sold';
					} else if (isVerified) {
						badgeClass = 'verified';
						badgeText = '✅ Verified';
					}
				} else if (isVerified) {
					badgeClass = 'verified';
					badgeText = '✅ Verified';
				}

				// Create Property Card
				const card = document.createElement('div');
				card.className = 'property-card';
				card.innerHTML = `
                    <div class="card-cover"></div>
                    <div class="card-header">
                        <span class="prop-id">#${propId}</span>
                        <span class="badge ${badgeClass}">
                            ${badgeText}
                        </span>
                    </div>
                    <div class="card-body">
                        <div class="info-row">
                            <span class="info-label">📍 Location</span>
                            <span class="info-value">${propLocation}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">💰 Price</span>
                            <span class="info-value price">${priceEth} ETH</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">👤 Owner</span>
                            <span class="info-value address-pill" title="${propOwner}">
                                ${propOwner.substring(0, 6)}...${propOwner.substring(38)}
                            </span>
                        </div>
                    </div>
                `;

				// Append exactly once per valid property
				propertiesGrid.appendChild(card);
			}

		} catch (error) {
			console.error("Error loading properties:", error);
		}
	}

	// 3. Form Submit Handlers

	// Register Property Form
	registerForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (!realEstateContract || !currentAccount) return alert("Please connect wallet first");

		const id = document.getElementById('regId').value;
		const location = document.getElementById('regLocation').value;
		const priceEth = document.getElementById('regPrice').value;

		try {
			// Convert Ether to Wei before pushing to blockchain
			const priceWei = web3.utils.toWei(priceEth, 'ether');

			await realEstateContract.methods.registerProperty(id, location, priceWei)
				.send({ from: currentAccount });

			alert("Property Registered Successfully!");
			registerForm.reset();
			loadProperties();

		} catch (error) {
			console.error("Registration failed:", error);
			alert("Registration failed. Check console for details.");
		}
	});

	// Verify Property Form (Admin only)
	verifyForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (!realEstateContract || !currentAccount) return alert("Please connect wallet first");

		const id = document.getElementById('verifyId').value;

		try {
			await realEstateContract.methods.verifyProperty(id).send({ from: currentAccount });
			alert(`Property #${id} Verified Successfully!`);
			verifyForm.reset();
			loadProperties();
		} catch (error) {
			console.error("Verification failed:", error);
			alert("Verification failed. Ensure you are the admin and the property exists.");
		}
	});

	// Buy Property Form
	buyForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (!realEstateContract || !currentAccount) return alert("Please connect wallet first");

		const id = document.getElementById('buyId').value;
		const priceEth = document.getElementById('buyPrice').value;

		try {
			const priceWei = web3.utils.toWei(priceEth, 'ether');

			// Sending matching value with transaction
			await realEstateContract.methods.buyProperty(id)
				.send({ from: currentAccount, value: priceWei });

			alert(`Property #${id} Bought Successfully!`);
			buyForm.reset();
			loadProperties();
		} catch (error) {
			console.error("Purchase failed:", error);
			alert("Purchase failed. Check if verified, exact price, and not already yours.");
		}
	});

	// View Ownership History Form
	historyForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (!realEstateContract) return alert("Please connect wallet first");

		const id = document.getElementById('historyId').value;
		const historyContainer = document.getElementById('historyResult');

		try {
			historyContainer.innerHTML = 'Loading...';
			const history = await realEstateContract.methods.getOwnershipHistory(id).call();

			if (history.length === 0) {
				historyContainer.innerHTML = '<span style="color:red">No history found or property does not exist.</span>';
				return;
			}

			// Construct list dynamically
			let htmlList = '<strong>Ownership Path:</strong><br>';
			history.forEach((addr, index) => {
				htmlList += `<div class="history-item">${index + 1}. ${addr}</div>`;
			});
			historyContainer.innerHTML = htmlList;

		} catch (error) {
			console.error("Failed to fetch history:", error);
			historyContainer.innerHTML = '<span style="color:red">Error fetching history.</span>';
		}
	});

	// Attach generic refresh event
	refreshBtn.addEventListener('click', loadProperties);

	// Attach connect wallet event
	connectWalletBtn.addEventListener('click', connectWallet);

});
