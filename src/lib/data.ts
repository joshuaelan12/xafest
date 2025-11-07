export type Transaction = {
  id: string;
  type: 'Investment' | 'Withdrawal' | 'Profit';
  amount: number;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
};

export type User = {
  id: string;
  name: string;
  email: string;
  totalInvested: number;
  totalProfit: number;
  memberSince: string;
};

export type Investment = {
    id: string;
    name: string;
    description: string;
    minInvestment: number;
    apy: number;
}

export const mockUser = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
};

export const mockStats = {
  totalInvestment: 7500,
  totalProfit: 1250.75,
  pendingWithdrawals: 0,
  monthlyRoi: 5.5,
};

export const mockTransactions: Transaction[] = [
  { id: 'txn1', type: 'Investment', amount: 5000, date: '2023-05-01', status: 'Completed' },
  { id: 'txn2', type: 'Profit', amount: 275, date: '2023-06-01', status: 'Completed' },
  { id: 'txn3', type: 'Investment', amount: 2500, date: '2023-06-15', status: 'Completed' },
  { id: 'txn4', type: 'Profit', amount: 412.50, date: '2023-07-01', status: 'Completed' },
  { id: 'txn5', type: 'Withdrawal', amount: 1000, date: '2023-07-25', status: 'Pending' },
  { id: 'txn6', type: 'Profit', amount: 357.25, date: '2023-08-01', status: 'Completed' },
  { id: 'txn7', type: 'Withdrawal', amount: 500, date: '2023-06-25', status: 'Completed' },
];

export const mockUsers: User[] = [
    { id: 'user1', name: 'Ben Stokes', email: 'ben.stokes@example.com', totalInvested: 15000, totalProfit: 2300, memberSince: '2023-01-10' },
    { id: 'user2', name: 'Chloe Kim', email: 'chloe.kim@example.com', totalInvested: 8500, totalProfit: 950, memberSince: '2023-03-22' },
    { id: 'user3', name: 'David Villa', email: 'david.villa@example.com', totalInvested: 25000, totalProfit: 4500, memberSince: '2022-11-05' },
    { id: 'user4', name: 'Ellyse Perry', email: 'ellyse.perry@example.com', totalInvested: 5000, totalProfit: 450, memberSince: '2023-05-18' },
];

export const mockWithdrawalRequests = [
    { id: 'wd001', userId: 'user2', userName: 'Chloe Kim', amount: 1000, date: '2023-07-25', status: 'Pending' },
    { id: 'wd002', userId: 'user4', userName: 'Ellyse Perry', amount: 250, date: '2023-07-25', status: 'Pending' },
    { id: 'wd003', userId: 'user1', userName: 'Ben Stokes', amount: 2000, date: '2023-06-25', status: 'Approved' },
];

export const mockInvestments: Investment[] = [
    { id: 'inv1', name: 'XAF Growth Fund', description: 'High-growth potential targeting emerging markets.', minInvestment: 1000, apy: 12.5 },
    { id: 'inv2', name: 'XAF Stable Yield', description: 'Lower-risk fund with stable, consistent returns.', minInvestment: 500, apy: 7.2 },
    { id: 'inv3', name: 'XAF Tech Innovators', description: 'Invest in the next generation of technology.', minInvestment: 2500, apy: 18.0 },
]

export const adminUser = {
  email: "admin@xafest.com",
  password: "adminpassword"
}
