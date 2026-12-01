export type Role = "ADMIN" | "CITIZEN" | "STAFF";
export interface User { id: string; name: string; email: string; phone?: string | null; role: Role; }
export interface ApiResponse<T> { success: boolean; message?: string; data: T; }
export interface AuthData { token: string; user: User; }
export interface Complaint { id: string; title: string; description: string; location: string; status: string; priority: string; createdAt: string; category?: { name: string }; }
export interface ServiceApplication { id: string; applicationNo: string; serviceType: string; applicantName: string; applicantPhone: string; applicantAddress: string; feeAmount: string | number; status: string; createdAt: string; }
export interface Payment { id: string; tranId: string; amount: string | number; currency: string; status: string; createdAt: string; gatewayPageUrl?: string; }
export interface Department { id: string; name: string; description?: string | null; isActive: boolean; }
export interface Category { id: string; name: string; description?: string | null; departmentId: string; isActive: boolean; department?: Department; }
export interface Assignment { id: string; complaintId: string; staffId: string; isActive: boolean; complaint?: Complaint; }
export interface Notification { id: string; title: string; message: string; isRead: boolean; createdAt: string; }
