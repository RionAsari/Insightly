# Betting System Test Guide

## Overview
Three critical betting system fixes have been implemented:
1. **Transaction Hash Validation** - Wait for confirmation before showing success
2. **Bet Restrictions** - Prevent users from betting twice on same market
3. **Dashboard Updates** - Automatically refresh positions after successful bet

## Quick Start Test (5-10 minutes)

### Test 1: Transaction Confirmation Flow
**Goal:** Verify that transaction hash appears on explorer after wait time

**Steps:**
1. Open browser DevTools: Press `F12`, go to **Console** tab
2. Navigate to a market detail page
3. Enter bet amount (e.g., 0.1 STT)
4. Click "Check Balance" first to ensure you have STT
5. Click **Place Bet** button
6. **When prompted BY WALLET:** Confirm the transaction
7. **Watch console logs** - You should see emojis:
   - 📤 "Sending bet transaction"
   - ✅ "Transaction sent with hash: 0x..."
   - ⏳ "Waiting for confirmation (may take 10-60 seconds)..."
   - 📦 "Transaction receipt"

**Expected Results:**
- ✅ Bet panel shows **green success message** with transaction hash
- ✅ Hash appears in shortened format: `0x1234...5678`
- ✅ **"View on Explorer"** button is clickable and blue
- ✅ Console shows checkmark ✓ emoji for confirmation
- ✅ onBetPlaced callback fires (console shows 🔄 "Refreshing market data")

**If Transaction Submitted State (Not Yet Confirmed):**
- 🟦 Blue information box appears instead of green
- Message: "✓ Transaction Submitted" + details
- **"View on Explorer"** button still available
- 💡 Tooltip: "Your bet has been submitted! Check the explorer or wait 30-60 seconds for confirmation."

**Verification on Explorer:**
- Wait 30-60 seconds (Somnia network speed varies)
- Click **"View on Explorer"** button
- Should see: Transaction status = **"success"** (green checkmark)
- If shows "Unable to locate": Network still processing, wait longer
- If shows "failed" (red X): Check console logs for error

---

### Test 2: Bet Restriction / No Duplicate Bets
**Goal:** Verify users cannot place second bet on same market

**Steps:**
1. On a market detail page, place a bet (YES or NO)
2. Wait for confirmation (see Test 1)
3. **After successful bet**, look at the betting panel
4. Try to place another bet on same market
5. Navigate away and come back to same market
6. Try to place another bet

**Expected Results:**
- ✅ After first bet confirmation, betting panel shows **LOCKED STATE**:
  - Large emoji (🔒 for NO bet, ✅ for YES bet)
  - Text: **"YOUR CURRENT BET"** with amount
  - Color coded: 🟢 green for YES bet, 🔴 red for NO bet
  - "Betting is locked" message
  - Placeholder text: "Already have a position. Manage on dashboard."

- ✅ Try clicking "Place Bet" - Button is **DISABLED** (grayed out)
- ✅ Navigate to **different market** - Betting panel is **UNLOCKED**, can place new bet
- ✅ Return to original market - Still shows **LOCKED** state
- ✅ Console shows `✓ User already has position - Locking bet panel`

**Manual Unlock (For Testing Multiple Bets):**
- To test another bet: Claim winnings or wait for market resolution
- Or use different wallet address if available
- Refresh page after claiming to see locked state disappear

---

### Test 3: Dashboard Auto-Updates
**Goal:** Verify dashboard catches new positions without page refresh

**Steps:**
1. Open **Dashboard** page in one tab/window
2. Open **Market detail** page in second tab/window
3. Place a bet on the market (wait for confirmation)
4. Switch back to **Dashboard** tab
5. Watch for new position to appear
6. Let dashboard auto-refresh (updates every 5 seconds)

**Expected Results:**
- ✅ After placing bet, Dashboard **does NOT need refresh**
- ✅ New position appears within **5-10 seconds** automatically
- ✅ Position shows correct market name, amount, side (YES/NO)
- ✅ If not immediate, dashboard auto-polls every 5s - eventually appears
- ✅ Can see **"Claim Winnings"** button if market resolved
- ✅ No infinite loading spinners

**Button Location:**
- Dashboard refresh button (↻) on Dashboard page updates all positions
- Manual refresh useful for testing

---

## Detailed Console Logging (For Debugging)

### Expected Console Output for Successful Bet:

```
📤 Sending bet transaction...
✅ Transaction sent with hash: 0x8f6052e812c4a63efc75bb27f70d25537705d083778e7c275f6b7aba986091fc
⏳ Waiting for confirmation (may take 10-60 seconds)...
📦 Transaction receipt: success
✓ Transaction confirmed on-chain!
🔄 Refreshing market data...
```

### Expected Console Output for Pending Confirmation:

```
📤 Sending bet transaction...
✅ Transaction sent with hash: 0x8f6052e812c4a63efc75bb27f70d25537705d083778e7c275f6b7aba986091fc
⏳ Waiting for confirmation (may take 10-60 seconds)...
⚠️ Confirmation check failed: Timeout waiting for transaction...
🔄 Refreshing market data (even though confirmation pending)...
```

### Expected Console Output for Bet Restriction Check:

```
✅ Position found via direct mapping:
   - Side: YES
   - Amount: 100000000000000000 (0.1 in decimals)
✓ User already has position - Locking bet panel
```

---

## Troubleshooting

### Issue: Hash shows "Unable to locate" on explorer after 60+ seconds
**Possible Causes:**
- Network connectivity issue
- Transaction not actually sent (check wallet for failed confirmation)
- RPC endpoint problem

**Solution:**
- Wait additional 30-60 seconds and refresh explorer
- Check if transaction appears as "pending" status
- If still not appearing after 2 minutes: Contact Somnia team about RPC health

### Issue: Can still place second bet (Restriction not working)
**Debugging:**
1. Open Console: Check logs for "Already has position"
2. If logs don't show position check, add breakpoint at `checkUserBet()` function
3. Verify market contract has `yesBets` or `noBets` mappings
4. Alternative: Try different market - may have different contract version

**Fallback:**
- If contract doesn't have `getUserPosition()`, system uses `yesBets[address]` mapping
- Both methods should work, but check console for which method succeeded

### Issue: Dashboard not updating after bet
**Debugging:**
1. Click Dashboard refresh button (↻) - Does position appear?
2. If yes: Check browser console for polling errors
3. If no: Check wallet is connected with same address
4. Verify position in wallet history matches expected market

**Solution:**
- Manual refresh works as interim solution
- Auto-polling retries every 5 seconds - wait up to 30 seconds
- If still not appearing: Refresh entire page with F5

### Issue: Transaction reverted on-chain
**Console Error:** "Transaction reverted on-chain. Insufficient balance or market closed?"

**Causes:**
- Not enough STT balance for bet + gas
- Market already resolved/closed
- Smart contract bug

**Solution:**
- Verify STT balance via "Check Balance" button (should use Wagmi balance check)
- Try smaller bet amount
- Choose different market if closed
- Contact support if multiple markets affected

---

## Performance Notes

### Somnia Network Characteristics:
- **RPC Endpoint:** https://dream-rpc.somnia.network
- **Chain ID:** 50312
- **Block Time:** ~2-3 seconds
- **Confirmation Wait:** 10-60 seconds typical
- **Transaction Finality:** 2 confirmations for safety
- **Auto-Poll Interval:** 5 seconds (dashboard)

### Polling Details:
- Dashboard uses `useUserPositions()` hook
- Polls positions every 5 seconds automatically
- Debounced to prevent excessive network calls
- Caches results in localStorage (per wallet address)
- Syncs across tabs via storage events

---

## Success Criteria Checklist

After running all three tests, you should have:

- [ ] ✅ Transaction hash appears in UI immediately after wallet confirmation
- [ ] ✅ Hash visible on Somnia explorer within 30-60 seconds with "success" status
- [ ] ✅ Green/blue success message shown with "View on Explorer" button
- [ ] ✅ Console shows proper emoji-prefixed logging flow
- [ ] ✅ Cannot place second bet on same market (panel locked)
- [ ] ✅ Locked state shows correct bet side and amount
- [ ] ✅ Different markets allow new bets
- [ ] ✅ Dashboard updates automatically within 10 seconds (no page refresh needed)
- [ ] ✅ New position visible on dashboard after market bet
- [ ] ✅ Manual refresh button works as backup
- [ ] ✅ No infinite loading spinners
- [ ] ✅ Console logs show "onBetPlaced callback" firing

---

## What Changed

### BetPanel.tsx Updates:
1. **Added `usePublicClient`** hook for transaction confirmation
2. **Validates transaction hash** format (must start with `0x`)
3. **Waits for 2 confirmations** before showing success (60-second timeout)
4. **Detailed logging** with emoji prefixes for debugging
5. **Better error categorization:** Wallet rejection vs. network issues
6. **`onBetPlaced` callback** fires AFTER confirmation (not before)
7. **Fallback for slow networks:** Shows transaction as "submitted" if confirmation pending

### Market Detail Page Updates:
1. **Enhanced bet detection** with dual methods:
   - Primary: `getUserPosition()` function
   - Fallback: Direct `yesBets[address]` and `noBets[address]` mappings
2. **Proper error handling** for missing contract functions
3. **Detailed logging** showing which detection method succeeded
4. **Locked bet panel** prevents duplicate bets with clear UI
5. **Color-coded lock display:** Green for YES, red for NO
6. **`handleBetPlaced` callback** now properly:
   - Refreshes market pools (totalPool, yesPool, noPool)
   - Refreshes market state (isResolved, outcome)
   - Re-checks user position to lock panel
   - Calls with detailed logging at each step

---

## Questions?

Common questions to check console logs:
- "Why isn't my bet showing?" → Check timestamps, verify account connected
- "Why is lock panel not appearing?" → Look for position check logs
- "Is my transaction real?" → Verify hash on explorer (may take 60 seconds)
- "Can I test with multiple bets?" → Try different wallet or wait for market resolution
