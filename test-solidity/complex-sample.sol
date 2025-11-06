// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ComplexContract {
    // State variables
    address public owner;
    mapping(address => uint256) public balances;
    mapping(address => mapping(address => uint256)) public allowances;
    uint256 public totalSupply;
    
    // Structs and enums
    struct Proposal {
        string description;
        uint256 voteCount;
        mapping(address => bool) voted;
    }
    
    enum Status { Pending, Active, Completed, Cancelled }
    
    Proposal[] public proposals;
    Status public currentStatus;
    
    // Events
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event ProposalCreated(uint256 indexed proposalId, string description);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    modifier validAddress(address _addr) {
        require(_addr != address(0), "Invalid address");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
        totalSupply = 1000000 * 10**18;
        balances[owner] = totalSupply;
        currentStatus = Status.Pending;
    }
    
    // Functions
    function transfer(address to, uint256 amount) external returns (bool) {
        return _transfer(msg.sender, to, amount);
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowances[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 currentAllowance = allowances[from][msg.sender];
        require(currentAllowance >= amount, "Insufficient allowance");
        
        unchecked {
            allowances[from][msg.sender] = currentAllowance - amount;
        }
        
        return _transfer(from, to, amount);
    }
    
    function _transfer(address from, address to, uint256 amount) internal validAddress(to) returns (bool) {
        require(balances[from] >= amount, "Insufficient balance");
        
        unchecked {
            balances[from] -= amount;
            balances[to] += amount;
        }
        
        emit Transfer(from, to, amount);
        return true;
    }
    
    function createProposal(string memory description) external onlyOwner returns (uint256) {
        uint256 proposalId = proposals.length;
        proposals.push();
        Proposal storage newProposal = proposals[proposalId];
        newProposal.description = description;
        
        emit ProposalCreated(proposalId, description);
        return proposalId;
    }
    
    function vote(uint256 proposalId) external {
        require(proposalId < proposals.length, "Invalid proposal");
        Proposal storage proposal = proposals[proposalId];
        require(!proposal.voted[msg.sender], "Already voted");
        
        proposal.voted[msg.sender] = true;
        proposal.voteCount++;
    }
    
    function updateStatus(Status newStatus) external onlyOwner {
        currentStatus = newStatus;
    }
    
    function getBalance(address account) external view returns (uint256) {
        return balances[account];
    }
    
    function getProposalCount() external view returns (uint256) {
        return proposals.length;
    }
    
    // Fallback and receive functions
    fallback() external payable {
        revert("Contract does not accept ETH");
    }
    
    receive() external payable {
        // This function is called when the contract receives Ether
    }
    
    // Assembly example
    function assemblyExample(uint256 x) public pure returns (uint256 result) {
        assembly {
            result := mul(x, 2)
        }
    }
}