import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import MultiSigWalletABI from "../contracts/MultiSigWallet.json";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export function useMultiSig() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [owners, setOwners] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [required, setRequired] = useState(0);
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  // Connect MetaMask
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum);
      const _signer = await _provider.getSigner();
      const _account = await _signer.getAddress();
      const _contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        MultiSigWalletABI.abi,
        _signer
      );
      setProvider(_provider);
      setSigner(_signer);
      setAccount(_account);
      setContract(_contract);
    } catch (err) {
      console.error("Connection error:", err);
    }
  };

  // Load contract data
  const loadData = useCallback(async () => {
    if (!contract || !provider) return;
    try {
      const _owners = await contract.getOwners();
      const _required = await contract.required();
      const _txCount = await contract.getTransactionCount();
      const _balance = await provider.getBalance(CONTRACT_ADDRESS);

      setOwners(_owners);
      setRequired(Number(_required));
      setBalance(ethers.formatEther(_balance));

      const txs = [];
      for (let i = 0; i < Number(_txCount); i++) {
        const tx = await contract.getTransaction(i);
        const isApproved = account
          ? await contract.approved(i, account)
          : false;
        txs.push({
          index: i,
          to: tx.to,
          value: ethers.formatEther(tx.value),
          executed: tx.executed,
          approvalCount: Number(tx.approvalCount),
          isApproved,
        });
      }
      setTransactions(txs);
    } catch (err) {
      console.error("Load error:", err);
    }
  }, [contract, provider, account]);

  useEffect(() => {
    if (contract) loadData();
  }, [contract, loadData]);

  // Submit transaction
  const submitTransaction = async (to, valueEth) => {
    setLoading(true);
    try {
      const tx = await contract.submitTransaction(
        to,
        ethers.parseEther(valueEth),
        "0x"
      );
      await tx.wait();
      await loadData();
    } catch (err) {
      console.error("Submit error:", err);
      alert("Error: " + err.message);
    }
    setLoading(false);
  };

  // Approve transaction
  const approveTransaction = async (txIndex) => {
    setLoading(true);
    try {
      const tx = await contract.approveTransaction(txIndex);
      await tx.wait();
      await loadData();
    } catch (err) {
      console.error("Approve error:", err);
      alert("Error: " + err.message);
    }
    setLoading(false);
  };

  // Execute transaction
  const executeTransaction = async (txIndex) => {
    setLoading(true);
    try {
      const tx = await contract.executeTransaction(txIndex);
      await tx.wait();
      await loadData();
    } catch (err) {
      console.error("Execute error:", err);
      alert("Error: " + err.message);
    }
    setLoading(false);
  };

  // Revoke approval
  const revokeApproval = async (txIndex) => {
    setLoading(true);
    try {
      const tx = await contract.revokeApproval(txIndex);
      await tx.wait();
      await loadData();
    } catch (err) {
      console.error("Revoke error:", err);
      alert("Error: " + err.message);
    }
    setLoading(false);
  };

  return {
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
    loadData,
  };
}