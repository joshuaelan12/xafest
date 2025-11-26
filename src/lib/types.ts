// This file can be used to share types across client and server
// Not super useful for this project as it stands but good practice

export type TransactionHistory = {
    id: string;
    userId: string;
    transactionType: 'investment' | 'withdrawal' | 'profit' | 'deposit' | 'referral_bonus';
    amount: number;
    transactionDate: string;
    description: string;
    status?: 'pending' | 'completed' | 'failed';
};

export type Investment = {
    id: string;
    userId: string;
    planName: string;
    amount: number;
    investmentDate: string;
    maturityDate: string;
    roiRate: number;
    status: 'active' | 'matured';
};

export type WithdrawalRequest = {
    id: string;
    userId: string;
    amount: number;
    requestDate: string;
    status: 'pending' | 'approved' | 'rejected';
    processedDate?: string;
};

export type Deposit = {
    id: string;
    userId: string;
    amount: number;
    depositDate: string;
    status: 'pending' | 'completed' | 'failed';
};

export type UserProfile = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    dateOfBirth: string;
    signupDate: string;
    isAdmin: boolean;
    referralCode: string;
    referredBy?: string | null;
    firstDepositCompleted: boolean;
}

export type Referral = {
    id: string;
    referrerId: string;
    referredUserId: string;
    referredUserEmail: string;
    signupDate: string;
    bonusAwarded: boolean;
}

export type SupportTicket = {
    id: string;
    userId: string;
    email: string;
    subject: string;
    category: string;
    message: string;
    createdAt: string;
    status: 'open' | 'in-progress' | 'closed';
    userName?: string; 
};

    
    