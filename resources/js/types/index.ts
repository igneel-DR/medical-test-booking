export interface Appointment {
    id: number;
    user_id: number;
    test_type_id: number;
    laboratory_id: number;
    appointment_date: string;
    appointment_time: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    created_at: string;
    updated_at: string;
    test_type?: {
        id: number;
        name: string;
        description: string;
        price: number;
    };
    laboratory?: {
        id: number;
        name: string;
        address: string;
    };
    payment?: {
        id: number;
        amount: number;
        payment_id: string;
        status: 'pending' | 'completed' | 'cancelled' | 'failed';
        created_at: string;
        updated_at: string;
    };
} 