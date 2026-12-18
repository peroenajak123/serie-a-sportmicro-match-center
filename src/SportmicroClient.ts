import axios from 'axios';

const API_BASE_URL = 'https://football.sportmicro.com';

const SportmicroClient = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Authorization': `Bearer ${process.env.SPORTMICRO_API_KEY}` }
});

export const fetchTeamsByLeague = async (leagueId: string) => {
    try {
        const response = await axios.get(`/teams-by-league?league_id=eq.${leagueId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching teams:', error.message);
        throw error; // Rethrow the error for testing purposes
    }
};

export const fetchMatchesByDate = async (date: string, leagueId: string) => {
    try {
        const response = await SportmicroClient.get(`/matches-by-date-league?date=eq.${date}&league_id=eq.${leagueId}`);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error('Error fetching matches:', error.message);
        }
        throw error; // Rethrow the error for testing purposes
    }
};

export default SportmicroClient;  
