export default interface User {
    id: string;
    email: string;
    createdAt: Date;
    profile: {
        id: string;
        monthSalary: number;
        currency: string;
    }
}