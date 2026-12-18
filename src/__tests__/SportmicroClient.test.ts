import { fetchTeamsByLeague } from '../SportmicroClient';
import axios from 'axios';

jest.mock('axios');

describe('SportmicroClient', () => {
    it('fetches teams by league', async () => {
        const leagueId = '123';
        const teams = [{ id: 1, name: 'Team A' }, { id: 2, name: 'Team B' }];

        (axios as jest.Mocked<typeof axios>).get.mockResolvedValueOnce({ data: teams });

        const result = await fetchTeamsByLeague(leagueId);

        expect(result).toEqual(teams);
        expect(axios.get).toHaveBeenCalledWith(`/teams-by-league?league_id=eq.${leagueId}`);
    });
    it('handles errors', async () => {
        const leagueId = '123';

        (axios as jest.Mocked<typeof axios>).get.mockRejectedValueOnce(new Error('Network Error'));

        await expect(fetchTeamsByLeague(leagueId)).rejects.toThrow('Network Error');
    });
});
