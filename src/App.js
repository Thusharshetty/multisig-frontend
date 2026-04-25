import React, { useState } from "react";
import { useMultiSig } from "./hooks/useMultiSig";
import "./App.css";

function App() {
  const {
    account,
    owners,
    transactions,
    required,
    balance,
    loading,
    connectWallet,
    submitTransaction,
    approveTransaction,
    executeTransaction,
    revokeApproval,
  } = useMultiSig();

  const [toAddress, setToAddress] = useState("");
  const [ethValue, setEthValue] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!toAddress || !ethValue) return;
    await submitTransaction(toAddress, ethValue);
    setToAddress("");
    setEthValue("");
  };

  const shortAddress = (addr) =>
    addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";

  return (
    <div className="app">
      {/* ── HEADER ── */}
      <header className="header">
        <h1>🔐 MultiSig Wallet</h1>
        <p className="subtitle">Requires {required} of {owners.length} approvals</p>
        {!account ? (
          <button className="btn btn-connect" onClick={connectWallet}>
            Connect MetaMask
          </button>
        ) : (
          <div className="account-badge">
            ✅ {shortAddress(account)}
          </div>
        )}
      </header>

      {account && (
        <div className="container">

          {/* ── WALLET INFO ── */}
          <div className="card">
            <h2>💰 Wallet Info</h2>
            <p><strong>Balance:</strong> {balance} ETH</p>
            <p><strong>Required Approvals:</strong> {required} of {owners.length}</p>
          </div>

          {/* ── OWNERS ── */}
          <div className="card">
            <h2>👥 Owners</h2>
            {owners.map((owner, i) => (
              <div key={i} className="owner-row">
                <span className="owner-num">Owner {i + 1}</span>
                <span className="owner-addr">{owner}</span>
                {owner.toLowerCase() === account.toLowerCase() && (
                  <span className="you-badge">YOU</span>
                )}
              </div>
            ))}
          </div>

          {/* ── SUBMIT TRANSACTION ── */}
          <div className="card">
            <h2>📤 Submit Transaction</h2>
            <form onSubmit={handleSubmit}>
              <input
                className="input"
                type="text"
                placeholder="Recipient address (0x...)"
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
              />
              <input
                className="input"
                type="number"
                placeholder="Amount in ETH"
                value={ethValue}
                onChange={(e) => setEthValue(e.target.value)}
                step="0.01"
              />
              <button
                className="btn btn-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "Processing..." : "Submit Transaction"}
              </button>
            </form>
          </div>

          {/* ── TRANSACTIONS ── */}
          <div className="card">
            <h2>📋 Transactions ({transactions.length})</h2>
            {transactions.length === 0 ? (
              <p className="empty">No transactions yet.</p>
            ) : (
              transactions.map((tx) => (
                <div key={tx.index} className={`tx-card ${tx.executed ? "executed" : ""}`}>
                  <div className="tx-header">
                    <span className="tx-id">TX #{tx.index}</span>
                    <span className={`tx-status ${tx.executed ? "done" : "pending"}`}>
                      {tx.executed ? "✅ Executed" : "⏳ Pending"}
                    </span>
                  </div>
                  <p><strong>To:</strong> {shortAddress(tx.to)}</p>
                  <p><strong>Value:</strong> {tx.value} ETH</p>
                  <p><strong>Approvals:</strong> {tx.approvalCount} / {required}</p>

                  {!tx.executed && (
                    <div className="tx-actions">
                      {!tx.isApproved ? (
                        <button
                          className="btn btn-approve"
                          onClick={() => approveTransaction(tx.index)}
                          disabled={loading}
                        >
                          👍 Approve
                        </button>
                      ) : (
                        <button
                          className="btn btn-revoke"
                          onClick={() => revokeApproval(tx.index)}
                          disabled={loading}
                        >
                          ↩️ Revoke
                        </button>
                      )}
                      {tx.approvalCount >= required && (
                        <button
                          className="btn btn-execute"
                          onClick={() => executeTransaction(tx.index)}
                          disabled={loading}
                        >
                          ⚡ Execute
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {!account && (
        <div className="welcome">
          <p>👆 Connect your MetaMask wallet to get started</p>
        </div>
      )}

      {loading && <div className="overlay">Processing transaction...</div>}
    </div>
  );
}

export default App;