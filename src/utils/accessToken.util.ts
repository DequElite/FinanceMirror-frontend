import axios from "axios";

export const ReturnAccessToken = () => localStorage.getItem('accessToken');
export const SetAccessToken = (accessToken: string) => {
    localStorage.setItem('accessToken', accessToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
};