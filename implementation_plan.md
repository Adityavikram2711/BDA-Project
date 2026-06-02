# Blockchain Real Estate Property Management DApp

This plan outlines the implementation for the complete, from-scratch decentralized application for tracking real estate properties, as requested.

## Proposed Changes

We will build the application in a newly instantiated local structure, containing the four requested core files.

### Smart Contract

#### [NEW] [RealEstate.sol](file:///d:/Desktop/Progamming Languages/BDA 1/RealEstate.sol)
This smart contract will act as the single source of truth:
- **Structs**: Define `Property` (`id`, `location`, `price`, `owner`, `isVerified`).
- **State Variables**: 
  - `propertyIds` array.
  - Mapping for properties.
  - Mapping for ownership history (arrays of addresses mapped by property ID).
  - Admin address tracker.
- **Modifiers**: `onlyAdmin` to restrict verification rights.
- **Functions**:
  - `registerProperty(uint id, string location, uint price)`: Checks for duplicate IDs. Adds to `propertyIds`, initializes `owner` to `msg.sender`, sets `isVerified` to `false`, and logs to ownership history.
  - `verifyProperty(uint id)`: Only accessible by Admin. Updates `isVerified` to `true`.
  - `buyProperty(uint id)`: Requires `isVerified` == `true` and correct `msg.value`. Transfers ETH to the old owner, updates ownership, adds new owner to ownership history.
  - `getPropertyDetails(uint id)`, `getAllPropertyIds()`, `getOwnershipHistory(uint id)`.

### Frontend Infrastructure

#### [NEW] [index.html](file:///d:/Desktop/Progamming Languages/BDA 1/index.html)
Clean dashboard layout:
- Left panel with structured UI controls:
  - MetaMask connect button & status read-out.
  - "Register Property" form.
  - "Buy Property" form.
  - "Verify Property" section (designed for admin usage).
  - "View History" section.
- Right panel logic for the Marketplace:
  - Container for displaying all registered properties as modern styling cards.

#### [NEW] [style.css](file:///d:/Desktop/Progamming Languages/BDA 1/style.css)
Using Vanilla CSS as per aesthetics guidelines:
- **Design Aspects**: 
  - Modern aesthetic using subtle gradients, glassmorphism elements, CSS custom variables for consistent tokens, and distinct shadow logic.
  - Focus on non-generic colors. Clean spacing.
  - Custom card styles for properties clearly emphasizing Id, Location, Price, and short Owner address, with conditional styling for Verified/Pending states.

#### [NEW] [app.js](file:///d:/Desktop/Progamming Languages/BDA 1/app.js)
Frontend logic mapping Web3.js with MetaMask:
- **Connection Logic**: Prompts Metamask for connection and instantiates `web3`. Tracks current `account`.
- **Contract Interface**: Setup to grab deployed Contract Address and ABI.
- **Event Listeners**: Attached in `DOMContentLoaded`.
- **Primary Handlers**: 
  - `loadProperties()`: Fetches `getAllPropertyIds()`, loops through, builds cards. Includes strict UI-clearing to prevent duplicate items from generating.
  - `registerProperty()`: Passes correct params, hooks UI feedback to smart contract call.
  - `verifyProperty()`: Invokes Admin-only verification.
  - `buyProperty()`: Includes custom amount scaling via `web3.utils.toWei` and passes `value` inside config to complete transaction.
  - `fetchHistory()`: Grabs tracking array.

## User Review Required

> [!WARNING]
> Please review the approach. 
> Since you will deploy locally using Remix + MetaMask + Ganache, you will need to manually copy the compiled **contract ABI** and deployed **contract address** into `app.js` later. I will add clear placeholder sections at the top of the file for you.

## Verification Plan

### Manual Verification
1. Open the project folder and connect the HTML to a local development server for accurate MetaMask integration (since local file protocol `file://` can sometimes block Web3 injections).
2. Deploy the `RealEstate.sol` contract to your local Ganache via Remix.
3. Add the ABI and Contract Address to `app.js` placeholders.
4. Interact with the application ensuring:
   - Account connection shows correctly.
   - You can register, preventing duplicate IDs.
   - Admin account can verify.
   - Secondary accounts can successfully Buy (while checking the ETH amount correctly transfers).
   - Display properties without duplication.
