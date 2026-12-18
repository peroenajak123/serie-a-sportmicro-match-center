import { useEffect, useState } from 'react';
import { fetchTeamsByLeague, fetchMatchesByDate } from '../SportmicroClient';

const Home = () => {
    const [teams, setTeams] = useState([]);
    const [matches, setMatches] = useState([]);
    const leagueId = '123'; // Example league ID
    const date = '2023-10-01'; // Example date

    useEffect(() => {
        const loadData = async () => {
            try {
                const teamsData = await fetchTeamsByLeague(leagueId);
                const matchesData = await fetchMatchesByDate(date, leagueId);
                setTeams(teamsData);
                setMatches(matchesData);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        loadData();
    }, []);

    return (
        <div>
            <h1>Serie A Match Center</h1>
            <h2>Teams</h2>
            <ul>
                {teams.map(team => (
                    <li key={team.id}>{team.name}</li>
                ))}
            </ul>
            <h2>Upcoming Matches</h2>
            <ul>
                {matches.map(match => (
                    <li key={match.id}>{match.home_team} vs {match.away_team} on {match.date}</li>
                ))}
            </ul>
        </div>
    );
};

export default Home;
