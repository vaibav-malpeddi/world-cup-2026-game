import React, { useState } from 'react';
import { Trophy, Clock, Target, Bot, Shuffle } from 'lucide-react';

const teams = {
  pot1: [
    { name: 'Qatar', conf: 'AFC', flag: '🇶🇦', rank: 51 },
    { name: 'Brazil', conf: 'CONMEBOL', flag: '🇧🇷', rank: 1 },
    { name: 'Belgium', conf: 'UEFA', flag: '🇧🇪', rank: 2 },
    { name: 'France', conf: 'UEFA', flag: '🇫🇷', rank: 3 },
    { name: 'Argentina', conf: 'CONMEBOL', flag: '🇦🇷', rank: 4 },
    { name: 'England', conf: 'UEFA', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', rank: 5 },
    { name: 'Spain', conf: 'UEFA', flag: '🇪🇸', rank: 7 },
    { name: 'Portugal', conf: 'UEFA', flag: '🇵🇹', rank: 8 }
  ],
  pot2: [
    { name: 'Mexico', conf: 'CONCACAF', flag: '🇲🇽', rank: 9 },
    { name: 'Netherlands', conf: 'UEFA', flag: '🇳🇱', rank: 10 },
    { name: 'Denmark', conf: 'UEFA', flag: '🇩🇰', rank: 11 },
    { name: 'Germany', conf: 'UEFA', flag: '🇩🇪', rank: 12 },
    { name: 'Uruguay', conf: 'CONMEBOL', flag: '🇺🇾', rank: 13 },
    { name: 'Switzerland', conf: 'UEFA', flag: '🇨🇭', rank: 14 },
    { name: 'United States', conf: 'CONCACAF', flag: '🇺🇸', rank: 15 },
    { name: 'Croatia', conf: 'UEFA', flag: '🇭🇷', rank: 16 }
  ],
  pot3: [
    { name: 'Senegal', conf: 'CAF', flag: '🇸🇳', rank: 20 },
    { name: 'Iran', conf: 'AFC', flag: '🇮🇷', rank: 21 },
    { name: 'Japan', conf: 'AFC', flag: '🇯🇵', rank: 23 },
    { name: 'Morocco', conf: 'CAF', flag: '🇲🇦', rank: 24 },
    { name: 'Serbia', conf: 'UEFA', flag: '🇷🇸', rank: 25 },
    { name: 'Poland', conf: 'UEFA', flag: '🇵🇱', rank: 26 },
    { name: 'South Korea', conf: 'AFC', flag: '🇰🇷', rank: 29 },
    { name: 'Tunisia', conf: 'CAF', flag: '🇹🇳', rank: 35 }
  ],
  pot4: [
    { name: 'Cameroon', conf: 'CAF', flag: '🇨🇲', rank: 37 },
    { name: 'Canada', conf: 'CONCACAF', flag: '🇨🇦', rank: 38 },
    { name: 'Ecuador', conf: 'CONMEBOL', flag: '🇪🇨', rank: 46 },
    { name: 'Saudi Arabia', conf: 'AFC', flag: '🇸🇦', rank: 49 },
    { name: 'Ghana', conf: 'CAF', flag: '🇬🇭', rank: 61 },
    { name: 'Wales', conf: 'UEFA', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', rank: 18 },
    { name: 'Costa Rica', conf: 'CONCACAF', flag: '🇨🇷', rank: 31 },
    { name: 'Australia', conf: 'AFC', flag: '🇦🇺', rank: 42 }
  ]
};

const allTeams = [...teams.pot1, ...teams.pot2, ...teams.pot3, ...teams.pot4];

export default function WorldCupTournament() {
  const [stage, setStage] = useState('teamSelect'); // teamSelect, draw, groupStage, roundOf16, quarters, semis, final, finished
  const [knockoutBracket, setKnockoutBracket] = useState(null);
  const [knockoutRound, setKnockoutRound] = useState('r16'); // r16, quarters, semis, final
  const [playerEliminated, setPlayerEliminated] = useState(false);
  const [playerTeam, setPlayerTeam] = useState(null);
  const [currentPot, setCurrentPot] = useState(1);
  const [availableTeams, setAvailableTeams] = useState(null);
  const [groups, setGroups] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const [lastDrawn, setLastDrawn] = useState(null);
  const [message, setMessage] = useState('');
  
  // Group stage
  const [matchday, setMatchday] = useState(1);
  const [groupStandings, setGroupStandings] = useState(null);
  const [currentMatch, setCurrentMatch] = useState(null);
  const [matchHistory, setMatchHistory] = useState([]);
  
  // Football game state
  const [gameState, setGameState] = useState('');
  const [tossWinner, setTossWinner] = useState('');
  const [playerCondition, setPlayerCondition] = useState('');
  const [botCondition, setBotCondition] = useState('');
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [currentTime, setCurrentTime] = useState(1);
  const [half, setHalf] = useState(1);
  const [playerNumber, setPlayerNumber] = useState('');
  const [botNumber, setBotNumber] = useState(null);
  const [lastResult, setLastResult] = useState('');
  const [showBotNumber, setShowBotNumber] = useState(false);
  const [gameMatchHistory, setGameMatchHistory] = useState([]);

  const selectTeam = (team) => {
    setPlayerTeam(team);
    setStage('draw');
    initializeDraw(team);
  };

  const initializeDraw = (selectedTeam) => {
    // Qatar is always pre-assigned to Group A
    const qatar = teams.pot1.find(t => t.name === 'Qatar');
    
    // Keep player's team in their original pot (don't remove from available teams)
    const newAvailable = {
      pot1: teams.pot1.filter(t => t.name !== 'Qatar'), // Remove Qatar only
      pot2: [...teams.pot2],
      pot3: [...teams.pot3],
      pot4: [...teams.pot4]
    };
    
    setAvailableTeams(newAvailable);
    setGroups({
      A: [qatar], // Qatar pre-assigned to Group A
      B: [], C: [], D: [], E: [], F: [], G: [], H: []
    });
    setMessage('Click a ball to start the draw from Pot 1');
  };

  const isValidPlacement = (team, groupKey, currentGroups) => {
    const group = currentGroups[groupKey];
    
    // For non-UEFA confederations: NO duplicate confederations allowed
    if (team.conf !== 'UEFA') {
      const hasSameConf = group.some(t => t.conf === team.conf);
      if (hasSameConf) return false;
    }
    
    // For UEFA: Maximum 2 UEFA teams per group
    if (team.conf === 'UEFA') {
      const uefaCount = group.filter(t => t.conf === 'UEFA').length;
      if (uefaCount >= 2) return false;
    }
    
    return true;
  };

  const canCompleteDrawFromState = (groups, remainingTeams, pot) => {
    // Simple heuristic: check if any team has zero valid placements
    const groupKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    
    for (let team of remainingTeams) {
      const validGroups = groupKeys.filter(g => {
        if (groups[g].length >= pot) return false;
        return isValidPlacement(team, g, groups);
      });
      
      if (validGroups.length === 0) {
        return false; // This team has nowhere to go
      }
    }
    
    return true;
  };

  const performDrawWithBacktracking = (availableTeamsList, currentGroups, pot) => {
    if (availableTeamsList.length === 0) {
      return { success: true, groups: currentGroups };
    }
    
    const groupKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    
    // Sort teams by constraint (most constrained first)
    const teamsWithConstraints = availableTeamsList.map(team => {
      const validGroupCount = groupKeys.filter(g => {
        if (currentGroups[g].length >= pot) return false;
        return isValidPlacement(team, g, currentGroups);
      }).length;
      return { team, validGroupCount };
    }).filter(t => t.validGroupCount > 0);
    
    if (teamsWithConstraints.length === 0) {
      return { success: false }; // Dead end
    }
    
    teamsWithConstraints.sort((a, b) => a.validGroupCount - b.validGroupCount);
    
    // Try placing the most constrained team
    const { team } = teamsWithConstraints[0];
    const validGroups = groupKeys.filter(g => {
      if (currentGroups[g].length >= pot) return false;
      return isValidPlacement(team, g, currentGroups);
    });
    
    // Shuffle valid groups for randomness
    const shuffledGroups = validGroups.sort(() => Math.random() - 0.5);
    
    for (let groupKey of shuffledGroups) {
      // Try placing team in this group
      const newGroups = JSON.parse(JSON.stringify(currentGroups));
      newGroups[groupKey].push(team);
      
      const remainingTeams = availableTeamsList.filter(t => t.name !== team.name);
      
      // Check if this placement allows completion
      if (canCompleteDrawFromState(newGroups, remainingTeams, pot)) {
        const result = performDrawWithBacktracking(remainingTeams, newGroups, pot);
        if (result.success) {
          return { success: true, groups: result.groups, placedTeam: team, placedGroup: groupKey };
        }
      }
    }
    
    return { success: false }; // Couldn't place this team anywhere
  };

  const drawTeam = () => {
    if (drawing) return;
    
    const potKey = `pot${currentPot}`;
    const drawableTeams = availableTeams[potKey];
    
    if (drawableTeams.length === 0) {
      if (currentPot < 4) {
        setCurrentPot(currentPot + 1);
        setMessage(`Pot ${currentPot} complete! Click to draw from Pot ${currentPot + 1}`);
      } else {
        setMessage('Draw complete! Starting group stage...');
        setTimeout(() => startGroupStage(), 2000);
      }
      return;
    }
    
    setDrawing(true);
    
    // Use backtracking to find valid placement
    const result = performDrawWithBacktracking(drawableTeams, groups, currentPot);
    
    if (!result.success) {
      // Backtracking failed - restart entire draw
      setMessage(`⚠️ Draw failed! Restarting...`);
      setDrawing(false);
      setTimeout(() => {
        selectTeam(playerTeam);
      }, 2000);
      return;
    }
    
    // Extract the first team that was placed
    const drawnTeam = result.placedTeam;
    const validGroup = result.placedGroup;
    
    const newGroups = { ...groups };
    newGroups[validGroup] = [...newGroups[validGroup], drawnTeam];
    const newAvailable = { ...availableTeams };
    newAvailable[potKey] = newAvailable[potKey].filter(t => t.name !== drawnTeam.name);
    
    setGroups(newGroups);
    setAvailableTeams(newAvailable);
    setLastDrawn({ team: drawnTeam, group: validGroup });
    
    const isPlayerTeam = drawnTeam.name === playerTeam.name;
    setMessage(`${drawnTeam.flag} ${drawnTeam.name} → Group ${validGroup}${isPlayerTeam ? ' (YOUR TEAM!)' : ''}`);
    
    setTimeout(() => {
      setDrawing(false);
      setLastDrawn(null);
      const remaining = newAvailable[potKey];
      if (remaining.length === 0 && currentPot < 4) {
        setCurrentPot(currentPot + 1);
        setMessage(`Pot ${currentPot} complete! Click to draw from Pot ${currentPot + 1}`);
      } else if (remaining.length === 0 && currentPot === 4) {
        setMessage('🎉 Draw Complete! Starting tournament...');
        setTimeout(() => startGroupStage(), 2000);
      } else {
        setMessage(`Click a ball to draw from Pot ${currentPot}`);
      }
    }, 2000);
  };

  const startGroupStage = () => {
    // Validate draw before starting
    console.log('=== VALIDATING DRAW ===');
    let valid = true;
    Object.keys(groups).forEach(g => {
      const groupTeams = groups[g];
      console.log(`Group ${g}:`, groupTeams.map(t => `${t.name} (${t.conf})`).join(', '));
      
      // Check for confederation violations
      const confCounts = {};
      groupTeams.forEach(t => {
        confCounts[t.conf] = (confCounts[t.conf] || 0) + 1;
      });
      
      Object.keys(confCounts).forEach(conf => {
        if (conf !== 'UEFA' && confCounts[conf] > 1) {
          console.error(`❌ VIOLATION in Group ${g}: ${confCounts[conf]} teams from ${conf}`);
          valid = false;
        }
        if (conf === 'UEFA' && confCounts[conf] > 2) {
          console.error(`❌ VIOLATION in Group ${g}: ${confCounts[conf]} UEFA teams (max 2)`);
          valid = false;
        }
      });
    });
    
    if (!valid) {
      console.error('Draw validation failed! Restarting...');
      setTimeout(() => selectTeam(playerTeam), 2000);
      return;
    }
    
    console.log('✅ Draw is valid!');
    
    const standings = {};
    Object.keys(groups).forEach(g => {
      const groupTeams = groups[g];
      standings[g] = groupTeams.map(team => ({
        ...team,
        played: 0, won: 0, drawn: 0, lost: 0,
        gf: 0, ga: 0, gd: 0, pts: 0
      }));
    });
    setGroupStandings(standings);
    setStage('groupStage');
    setMatchday(1);
    setMessage('Matchday 1 - Click "Start Matchday" to begin');
  };

  const simulateMatch = (team1, team2) => {
    const rankDiff = team1.rank - team2.rank;
    let team1Win = 0.5;
    
    if (rankDiff > 20) team1Win = 0.25;
    else if (rankDiff > 10) team1Win = 0.35;
    else if (rankDiff < -20) team1Win = 0.75;
    else if (rankDiff < -10) team1Win = 0.65;
    
    // 15% chance of upset
    if (Math.random() < 0.15) {
      team1Win = 1 - team1Win;
    }
    
    const outcome = Math.random();
    let score1, score2;
    
    if (outcome < team1Win * 0.7) {
      // Team 1 wins
      score1 = Math.floor(Math.random() * 3) + 1;
      score2 = Math.floor(Math.random() * score1);
    } else if (outcome < team1Win * 0.7 + 0.25) {
      // Draw
      const drawScore = Math.floor(Math.random() * 3);
      score1 = drawScore;
      score2 = drawScore;
    } else {
      // Team 2 wins
      score2 = Math.floor(Math.random() * 3) + 1;
      score1 = Math.floor(Math.random() * score2);
    }
    
    return { score1, score2 };
  };

  const startMatchday = () => {
    const playerGroup = Object.keys(groups).find(g => 
      groups[g].some(t => t.name === playerTeam.name)
    );
    
    // Determine player's opponent based on matchday
    const groupTeams = groups[playerGroup];
    const playerIndex = groupTeams.findIndex(t => t.name === playerTeam.name);
    
    let opponentIndex;
    if (matchday === 1) {
      // Matchday 1: Team 0 vs 1, Team 2 vs 3
      if (playerIndex === 0) opponentIndex = 1;
      else if (playerIndex === 1) opponentIndex = 0;
      else if (playerIndex === 2) opponentIndex = 3;
      else opponentIndex = 2;
    } else if (matchday === 2) {
      // Matchday 2: Team 0 vs 2, Team 1 vs 3
      if (playerIndex === 0) opponentIndex = 2;
      else if (playerIndex === 1) opponentIndex = 3;
      else if (playerIndex === 2) opponentIndex = 0;
      else opponentIndex = 1;
    } else {
      // Matchday 3: Team 0 vs 3, Team 1 vs 2
      if (playerIndex === 0) opponentIndex = 3;
      else if (playerIndex === 1) opponentIndex = 2;
      else if (playerIndex === 2) opponentIndex = 1;
      else opponentIndex = 0;
    }
    
    const opponent = groupTeams[opponentIndex];
    
    setCurrentMatch({ team1: playerTeam, team2: opponent, playerGroup, playerIndex, opponentIndex });
    startFootballGame(opponent);
  };

  const startFootballGame = (opponent) => {
    setGameState('toss');
    setCurrentMatch(prev => ({ ...prev, opponent }));
    setPlayerScore(0);
    setBotScore(0);
    setCurrentTime(1);
    setHalf(1);
    setPlayerNumber('');
    setBotNumber(null);
    setLastResult('');
    setShowBotNumber(false);
    setGameMatchHistory([]);
  };

  const performToss = (choice) => {
    const randomNum = Math.floor(Math.random() * 11);
    const isEven = randomNum % 2 === 0;
    const playerWins = (choice === 'even' && isEven) || (choice === 'odd' && !isEven);
    const winner = playerWins ? playerTeam.name : currentMatch.team2.name;
    setTossWinner(winner);
    
    if (!playerWins) {
      const botChoice = Math.random() < 0.5 ? 'difference' : 'same';
      setBotCondition(botChoice);
      setPlayerCondition(botChoice === 'difference' ? 'same' : 'difference');
      setTimeout(() => setGameState('playing'), 1500);
    } else {
      setGameState('chooseCondition');
    }
  };

  const selectCondition = (condition) => {
    setPlayerCondition(condition);
    setBotCondition(condition === 'difference' ? 'same' : 'difference');
    setGameState('playing');
  };

  const playRound = () => {
    const playerNum = parseInt(playerNumber);
    if (isNaN(playerNum) || playerNum < 0 || playerNum > 10) {
      setLastResult('Please enter a valid number (0-10)!');
      return;
    }

    const botNum = Math.floor(Math.random() * 11);
    setBotNumber(botNum);
    setShowBotNumber(true);

    const difference = Math.abs(playerNum - botNum);
    let result = '';
    let newPlayerScore = playerScore;
    let newBotScore = botScore;
    let newTime = currentTime;

    if (difference === 0) {
      newTime = currentTime + 1;
      if (playerCondition === 'same') {
        newPlayerScore++;
        result = `⚽ GOAL! ${playerTeam.name} scores! (Same: ${playerNum})`;
      } else {
        newBotScore++;
        result = `⚽ GOAL! ${currentMatch.team2.name} scores! (Same: ${playerNum})`;
      }
    } else if (difference === 1) {
      newTime = currentTime + 1;
      if (playerCondition === 'difference') {
        newPlayerScore++;
        result = `⚽ GOAL! ${playerTeam.name} scores! (Diff 1: ${playerNum} vs ${botNum})`;
      } else {
        newBotScore++;
        result = `⚽ GOAL! ${currentMatch.team2.name} scores! (Diff 1: ${playerNum} vs ${botNum})`;
      }
    } else {
      newTime = currentTime + difference;
      result = `⏱️ No goal. Time +${difference} min (You: ${playerNum} vs CPU: ${botNum})`;
    }

    setPlayerScore(newPlayerScore);
    setBotScore(newBotScore);
    setCurrentTime(newTime);
    setLastResult(result);
    setGameMatchHistory([...gameMatchHistory, { time: newTime, result, score: `${newPlayerScore}-${newBotScore}` }]);

    if (half === 1 && newTime >= 45) {
      setTimeout(() => {
        setGameState('halftime');
        setShowBotNumber(false);
        setPlayerNumber('');
      }, 2000);
    } else if (half === 2 && newTime >= 90) {
      setTimeout(() => {
        if (currentMatch && currentMatch.knockoutMatch) {
          finishKnockoutMatch(newPlayerScore, newBotScore);
        } else {
          finishMatch(newPlayerScore, newBotScore);
        }
      }, 2000);
    } else {
      setTimeout(() => {
        setShowBotNumber(false);
        setPlayerNumber('');
        setBotNumber(null);
      }, 2000);
    }
  };

  const startSecondHalf = () => {
    setHalf(2);
    setCurrentTime(45);
    setLastResult('');
    setGameState('playing');
  };

  const finishMatch = (finalPlayerScore, finalBotScore) => {
    // Simulate all other matches in this matchday
    simulateMatchday(finalPlayerScore, finalBotScore);
  };

  const simulateMatchday = (playerScoreFinal, botScoreFinal) => {
    const newStandings = JSON.parse(JSON.stringify(groupStandings));
    
    // Update player match
    const playerGroup = currentMatch.playerGroup;
    updateStanding(newStandings[playerGroup], playerTeam.name, playerScoreFinal, botScoreFinal);
    updateStanding(newStandings[playerGroup], currentMatch.team2.name, botScoreFinal, playerScoreFinal);
    
    // Simulate other matches in ALL groups
    Object.keys(groups).forEach(groupKey => {
      const groupTeams = groups[groupKey];
      
      // Generate matchday fixtures based on standard round-robin
      let matches = [];
      if (matchday === 1) {
        matches = [[0, 1], [2, 3]]; // Team 0 vs 1, Team 2 vs 3
      } else if (matchday === 2) {
        matches = [[0, 2], [1, 3]]; // Team 0 vs 2, Team 1 vs 3
      } else {
        matches = [[0, 3], [1, 2]]; // Team 0 vs 3, Team 1 vs 2
      }
      
      matches.forEach(([idx1, idx2]) => {
        const t1 = groupTeams[idx1];
        const t2 = groupTeams[idx2];
        
        // Skip if this is the player's group AND involves the player's match we just played
        if (groupKey === playerGroup) {
          const isPlayerMatch = (idx1 === currentMatch.playerIndex && idx2 === currentMatch.opponentIndex) ||
                                (idx2 === currentMatch.playerIndex && idx1 === currentMatch.opponentIndex);
          if (isPlayerMatch) {
            return; // Skip this match, already processed above
          }
        }
        
        // Simulate this match
        const { score1, score2 } = simulateMatch(t1, t2);
        updateStanding(newStandings[groupKey], t1.name, score1, score2);
        updateStanding(newStandings[groupKey], t2.name, score2, score1);
      });
    });
    
    // Sort standings
    Object.keys(newStandings).forEach(g => {
      newStandings[g].sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    });
    
    setGroupStandings(newStandings);
    setGameState('');
    setCurrentMatch(null); // Clear current match so button appears
    
    if (matchday < 3) {
      setMatchday(matchday + 1);
      setMessage(`Matchday ${matchday} complete! Ready for Matchday ${matchday + 1}`);
    } else {
      setMessage('Group stage complete! Preparing knockout stages...');
      setTimeout(() => {
        setupKnockoutStage();
      }, 2000);
    }
  };

  const updateStanding = (standings, teamName, goalsFor, goalsAgainst) => {
    const team = standings.find(t => t.name === teamName);
    if (!team) return;
    
    team.played++;
    team.gf += goalsFor;
    team.ga += goalsAgainst;
    team.gd = team.gf - team.ga;
    
    if (goalsFor > goalsAgainst) {
      team.won++;
      team.pts += 3;
    } else if (goalsFor === goalsAgainst) {
      team.drawn++;
      team.pts += 1;
    } else {
      team.lost++;
    }
  };

  const setupKnockoutStage = () => {
    // Get top 2 from each group
    const qualifiers = {};
    const groupKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    
    groupKeys.forEach(g => {
      const sorted = [...groupStandings[g]].sort((a, b) => 
        b.pts - a.pts || b.gd - a.gd || b.gf - a.gf
      );
      qualifiers[g] = {
        first: sorted[0],
        second: sorted[1]
      };
    });

    // Check if player qualified (top 2 in their group)
    let playerQualified = false;
    let playerPosition = 0;
    
    for (let g of groupKeys) {
      const sorted = [...groupStandings[g]].sort((a, b) => 
        b.pts - a.pts || b.gd - a.gd || b.gf - a.gf
      );
      const playerIdx = sorted.findIndex(t => t.name === playerTeam.name);
      if (playerIdx >= 0) {
        playerPosition = playerIdx + 1; // 1st, 2nd, 3rd, or 4th
        playerQualified = playerIdx < 2; // Top 2 qualify
        break;
      }
    }

    // Create Round of 16 bracket (standard WC format)
    const r16Matches = [
      { id: 1, team1: qualifiers.A.first, team2: qualifiers.B.second, name: 'Match 1: 1A vs 2B' },
      { id: 2, team1: qualifiers.C.first, team2: qualifiers.D.second, name: 'Match 2: 1C vs 2D' },
      { id: 3, team1: qualifiers.E.first, team2: qualifiers.F.second, name: 'Match 3: 1E vs 2F' },
      { id: 4, team1: qualifiers.G.first, team2: qualifiers.H.second, name: 'Match 4: 1G vs 2H' },
      { id: 5, team1: qualifiers.B.first, team2: qualifiers.A.second, name: 'Match 5: 1B vs 2A' },
      { id: 6, team1: qualifiers.D.first, team2: qualifiers.C.second, name: 'Match 6: 1D vs 2C' },
      { id: 7, team1: qualifiers.F.first, team2: qualifiers.E.second, name: 'Match 7: 1F vs 2E' },
      { id: 8, team1: qualifiers.H.first, team2: qualifiers.G.second, name: 'Match 8: 1H vs 2G' }
    ];

    if (!playerQualified) {
      setPlayerEliminated(true);
      setMessage(`${playerTeam.name} eliminated in group stage (${playerPosition}th place)! Simulating tournament...`);
      // Simulate entire tournament and show results with scores
      setTimeout(() => simulateEntireTournament(r16Matches), 2000);
      return;
    }

    setKnockoutBracket({ r16: r16Matches, quarters: [], semis: [], final: null, winner: null });
    setKnockoutRound('r16');
    setStage('knockout');
    setMessage('Round of 16 begins! Click to start your match');
  };

  const simulateKnockoutMatch = (team1, team2) => {
    const rankDiff = team1.rank - team2.rank;
    let team1WinProb = 0.5;
    
    if (rankDiff > 20) team1WinProb = 0.3;
    else if (rankDiff > 10) team1WinProb = 0.4;
    else if (rankDiff < -20) team1WinProb = 0.7;
    else if (rankDiff < -10) team1WinProb = 0.6;
    
    const outcome = Math.random();
    let score1, score2;
    
    if (outcome < team1WinProb * 0.7) {
      score1 = Math.floor(Math.random() * 3) + 1;
      score2 = Math.floor(Math.random() * score1);
    } else if (outcome < team1WinProb * 0.7 + 0.2) {
      // Draw - go to penalties
      const drawScore = Math.floor(Math.random() * 3);
      score1 = drawScore;
      score2 = drawScore;
      // Penalties
      const penaltyWinner = Math.random() < 0.5 ? 1 : 2;
      return { score1, score2, winner: penaltyWinner === 1 ? team1 : team2, penalties: true };
    } else {
      score2 = Math.floor(Math.random() * 3) + 1;
      score1 = Math.floor(Math.random() * score2);
    }
    
    return { score1, score2, winner: score1 > score2 ? team1 : team2, penalties: false };
  };

  const startKnockoutMatch = () => {
    const currentMatches = knockoutBracket[knockoutRound];
    const playerMatch = currentMatches.find(m => 
      m.team1.name === playerTeam.name || m.team2.name === playerTeam.name
    );

    if (!playerMatch) {
      // Player already eliminated, simulate rest
      simulateKnockoutRound();
      return;
    }

    const opponent = playerMatch.team1.name === playerTeam.name ? playerMatch.team2 : playerMatch.team1;
    setCurrentMatch({ 
      team1: playerTeam, 
      team2: opponent, 
      knockoutMatch: true,
      matchId: playerMatch.id
    });
    startFootballGame(opponent);
  };

  const finishKnockoutMatch = (finalPlayerScore, finalBotScore) => {
    let winner, penalties = false;
    
    if (finalPlayerScore > finalBotScore) {
      winner = playerTeam;
    } else if (finalBotScore > finalPlayerScore) {
      winner = currentMatch.team2;
      setPlayerEliminated(true);
    } else {
      // Penalties
      penalties = true;
      winner = Math.random() < 0.5 ? playerTeam : currentMatch.team2;
      if (winner.name !== playerTeam.name) {
        setPlayerEliminated(true);
      }
    }

    setMessage(`${winner.name} wins${penalties ? ' on penalties!' : '!'} Score: ${finalPlayerScore}-${finalBotScore}${penalties ? ' (Penalties)' : ''}`);
    
    setTimeout(() => {
      if (playerEliminated || winner.name !== playerTeam.name) {
        simulateRestFromKnockout(winner);
      } else {
        simulateKnockoutRound(winner);
      }
    }, 3000);
  };

  const simulateRestFromKnockout = (lastWinner = null) => {
    setMessage('Simulating remaining matches...');
    
    const currentMatches = knockoutBracket[knockoutRound];
    const results = [];

    // Simulate current round
    currentMatches.forEach(match => {
      if (lastWinner && (match.team1.name === playerTeam.name || match.team2.name === playerTeam.name)) {
        results.push({ ...match, winner: lastWinner });
      } else {
        const result = simulateKnockoutMatch(match.team1, match.team2);
        results.push({ ...match, ...result });
      }
    });

    let winners = results.map(r => r.winner);
    let allResults = { ...knockoutBracket };
    
    // Continue simulating remaining rounds
    if (knockoutRound === 'r16') {
      allResults.r16 = results;
      
      const quarterMatches = [
        { id: 1, team1: winners[0], team2: winners[1], name: 'QF1' },
        { id: 2, team1: winners[2], team2: winners[3], name: 'QF2' },
        { id: 3, team1: winners[4], team2: winners[5], name: 'QF3' },
        { id: 4, team1: winners[6], team2: winners[7], name: 'QF4' }
      ];
      
      const qfResults = quarterMatches.map(m => {
        const result = simulateKnockoutMatch(m.team1, m.team2);
        return { ...m, ...result };
      });
      allResults.quarters = qfResults;
      winners = qfResults.map(r => r.winner);
      
      const semiMatches = [
        { id: 1, team1: winners[0], team2: winners[1], name: 'SF1' },
        { id: 2, team1: winners[2], team2: winners[3], name: 'SF2' }
      ];
      
      const sfResults = semiMatches.map(m => {
        const result = simulateKnockoutMatch(m.team1, m.team2);
        return { ...m, ...result };
      });
      allResults.semis = sfResults;
      winners = sfResults.map(r => r.winner);
      
      const finalMatch = { id: 1, team1: winners[0], team2: winners[1], name: 'FINAL' };
      const finalResult = simulateKnockoutMatch(finalMatch.team1, finalMatch.team2);
      allResults.final = { ...finalMatch, ...finalResult };
      allResults.winner = finalResult.winner;
      
    } else if (knockoutRound === 'quarters') {
      allResults.quarters = results;
      
      const semiMatches = [
        { id: 1, team1: winners[0], team2: winners[1], name: 'SF1' },
        { id: 2, team1: winners[2], team2: winners[3], name: 'SF2' }
      ];
      
      const sfResults = semiMatches.map(m => {
        const result = simulateKnockoutMatch(m.team1, m.team2);
        return { ...m, ...result };
      });
      allResults.semis = sfResults;
      winners = sfResults.map(r => r.winner);
      
      const finalMatch = { id: 1, team1: winners[0], team2: winners[1], name: 'FINAL' };
      const finalResult = simulateKnockoutMatch(finalMatch.team1, finalMatch.team2);
      allResults.final = { ...finalMatch, ...finalResult };
      allResults.winner = finalResult.winner;
      
    } else if (knockoutRound === 'semis') {
      allResults.semis = results;
      
      const finalMatch = { id: 1, team1: winners[0], team2: winners[1], name: 'FINAL' };
      const finalResult = simulateKnockoutMatch(finalMatch.team1, finalMatch.team2);
      allResults.final = { ...finalMatch, ...finalResult };
      allResults.winner = finalResult.winner;
    }
    
    setKnockoutBracket(allResults);
    setTimeout(() => {
      setStage('finished');
      setMessage(`🏆 ${allResults.winner.name} are WORLD CHAMPIONS! 🏆 (You: ${getPlayerFinish()})`);
    }, 2000);
  };

  const simulateKnockoutRound = (playerWinner = null) => {
    const currentMatches = knockoutBracket[knockoutRound];
    const results = [];

    currentMatches.forEach(match => {
      if (playerWinner && (match.team1.name === playerTeam.name || match.team2.name === playerTeam.name)) {
        results.push({ ...match, winner: playerWinner, playerMatch: true });
      } else {
        const result = simulateKnockoutMatch(match.team1, match.team2);
        results.push({ ...match, ...result });
      }
    });

    const winners = results.map(r => r.winner);
    const newBracket = { ...knockoutBracket };

    if (knockoutRound === 'r16') {
      const quarterMatches = [
        { id: 1, team1: winners[0], team2: winners[1], name: 'QF1' },
        { id: 2, team1: winners[2], team2: winners[3], name: 'QF2' },
        { id: 3, team1: winners[4], team2: winners[5], name: 'QF3' },
        { id: 4, team1: winners[6], team2: winners[7], name: 'QF4' }
      ];
      newBracket.quarters = quarterMatches;
      setKnockoutBracket(newBracket);
      setKnockoutRound('quarters');
      setGameState('');
      setCurrentMatch(null);
      setMessage('Quarter-finals! Click to start your match');
    } else if (knockoutRound === 'quarters') {
      const semiMatches = [
        { id: 1, team1: winners[0], team2: winners[1], name: 'SF1' },
        { id: 2, team1: winners[2], team2: winners[3], name: 'SF2' }
      ];
      newBracket.semis = semiMatches;
      setKnockoutBracket(newBracket);
      setKnockoutRound('semis');
      setGameState('');
      setCurrentMatch(null);
      setMessage('Semi-finals! Click to start your match');
    } else if (knockoutRound === 'semis') {
      const finalMatch = { id: 1, team1: winners[0], team2: winners[1], name: 'FINAL' };
      newBracket.final = finalMatch;
      setKnockoutBracket(newBracket);
      setKnockoutRound('final');
      setGameState('');
      setCurrentMatch(null);
      setMessage('FINAL! Click to start the match');
    } else if (knockoutRound === 'final') {
      newBracket.winner = winners[0];
      setKnockoutBracket(newBracket);
      setStage('finished');
      setMessage(`🏆 ${winners[0].name} are WORLD CHAMPIONS! 🏆`);
    }
  };

  const simulateEntireTournament = (r16Matches) => {
    setMessage('Simulating entire tournament...');
    
    // Simulate R16
    const r16Results = r16Matches.map(match => {
      const result = simulateKnockoutMatch(match.team1, match.team2);
      return { ...match, ...result };
    });
    
    const r16Winners = r16Results.map(r => r.winner);
    
    // Simulate Quarters
    const quarterMatches = [
      { id: 1, team1: r16Winners[0], team2: r16Winners[1], name: 'QF1' },
      { id: 2, team1: r16Winners[2], team2: r16Winners[3], name: 'QF2' },
      { id: 3, team1: r16Winners[4], team2: r16Winners[5], name: 'QF3' },
      { id: 4, team1: r16Winners[6], team2: r16Winners[7], name: 'QF4' }
    ];
    
    const qfResults = quarterMatches.map(match => {
      const result = simulateKnockoutMatch(match.team1, match.team2);
      return { ...match, ...result };
    });
    
    const qfWinners = qfResults.map(r => r.winner);
    
    // Simulate Semis
    const semiMatches = [
      { id: 1, team1: qfWinners[0], team2: qfWinners[1], name: 'SF1' },
      { id: 2, team1: qfWinners[2], team2: qfWinners[3], name: 'SF2' }
    ];
    
    const sfResults = semiMatches.map(match => {
      const result = simulateKnockoutMatch(match.team1, match.team2);
      return { ...match, ...result };
    });
    
    const sfWinners = sfResults.map(r => r.winner);
    
    // Simulate Final
    const finalMatch = { id: 1, team1: sfWinners[0], team2: sfWinners[1], name: 'FINAL' };
    const finalResult = simulateKnockoutMatch(finalMatch.team1, finalMatch.team2);
    const finalWithResult = { ...finalMatch, ...finalResult };
    
    // Set complete bracket with scores
    setKnockoutBracket({
      r16: r16Results,
      quarters: qfResults,
      semis: sfResults,
      final: finalWithResult,
      winner: finalResult.winner
    });
    
    setStage('finished');
    setMessage(`🏆 ${finalResult.winner.name} are WORLD CHAMPIONS! 🏆`);
  };

  const createQuarters = (r16Winners) => [
    { team1: r16Winners[0], team2: r16Winners[1] },
    { team1: r16Winners[2], team2: r16Winners[3] },
    { team1: r16Winners[4], team2: r16Winners[5] },
    { team1: r16Winners[6], team2: r16Winners[7] }
  ];

  const createSemis = (qfWinners) => [
    { team1: qfWinners[0], team2: qfWinners[1] },
    { team1: qfWinners[2], team2: qfWinners[3] }
  ];

  const createFinal = (sfWinners) => [
    { team1: sfWinners[0], team2: sfWinners[1] }
  ];

  const getPlayerFinish = () => {
    if (knockoutRound === 'r16') return 'Round of 16';
    if (knockoutRound === 'quarters') return 'Quarter-finals';
    if (knockoutRound === 'semis') return 'Semi-finals';
    if (knockoutRound === 'final') return '2nd Place';
    return 'Group Stage';
  };

  const renderFootballGame = () => {
    if (gameState === 'toss') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-green-800 text-center mb-4">
              {playerTeam.name} vs {currentMatch.team2.name}
            </h2>
            <p className="text-center mb-6">Choose Odd or Even for the toss</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => performToss('odd')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                ODD
              </button>
              <button
                onClick={() => performToss('even')}
                className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700"
              >
                EVEN
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (gameState === 'chooseCondition') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-green-800 text-center mb-4">🎉 You won the toss!</h2>
            <p className="text-center mb-6">Choose your goal condition:</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => selectCondition('difference')}
                className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700"
              >
                1-Difference Goal
              </button>
              <button
                onClick={() => selectCondition('same')}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
              >
                Same Number Goal
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (gameState === 'halftime') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
            <h2 className="text-3xl font-bold text-green-800 mb-4">HALF TIME</h2>
            <div className="text-5xl font-bold text-green-700 my-6">
              {playerScore} - {botScore}
            </div>
            <button
              onClick={startSecondHalf}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700"
            >
              Start Second Half
            </button>
          </div>
        </div>
      );
    }

    if (gameState === 'playing') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-2xl p-6 mb-4">
              <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-green-800">
                  {playerTeam.flag} {playerTeam.name} vs {currentMatch.team2.flag} {currentMatch.team2.name}
                </h2>
                {currentMatch.knockoutMatch && (
                  <p className="text-red-600 font-bold">⚠️ KNOCKOUT STAGE - Winner advances!</p>
                )}
              </div>

              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200 mb-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Clock className="text-green-700" size={20} />
                    <span className="font-bold text-lg">Half {half} - {currentTime}'</span>
                  </div>
                  <div className="text-3xl font-bold text-green-800">
                    {playerScore} - {botScore}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-300">
                  <h3 className="font-bold text-lg mb-2">{playerTeam.name}</h3>
                  <div className="text-sm text-gray-600 mb-2">
                    <Target size={16} className="inline mr-1" />
                    Goal: {playerCondition === 'difference' ? 'Difference = 1' : 'Same Number'}
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value)}
                    disabled={showBotNumber}
                    className="w-full p-3 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none text-center text-xl font-bold"
                    placeholder="0-10"
                    onKeyPress={(e) => e.key === 'Enter' && !showBotNumber && playRound()}
                  />
                </div>

                <div className="bg-red-50 p-4 rounded-lg border-2 border-red-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Bot size={20} />
                    <h3 className="font-bold text-lg">{currentMatch.team2.name}</h3>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <Target size={16} className="inline mr-1" />
                    Goal: {botCondition === 'difference' ? 'Difference = 1' : 'Same Number'}
                  </div>
                  <div className="w-full p-3 border-2 border-red-300 rounded-lg text-center text-xl font-bold bg-gray-100">
                    {showBotNumber ? botNumber : '?'}
                  </div>
                </div>
              </div>

              <button
                onClick={playRound}
                disabled={showBotNumber}
                className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition disabled:bg-gray-400"
              >
                {showBotNumber ? 'WAIT...' : 'PLAY ROUND'}
              </button>

              {lastResult && (
                <div className="bg-yellow-50 border-2 border-yellow-300 p-4 rounded-lg text-center font-semibold mt-4">
                  {lastResult}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // RENDER STAGES
  if (stage === 'teamSelect') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <Trophy className="inline text-yellow-400 mb-2" size={50} />
            <h1 className="text-4xl font-bold text-white mb-2">2026 World Cup Tournament</h1>
            <p className="text-blue-200 text-lg">Select Your Team</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-2xl p-6">
            {Object.entries(teams).map(([potKey, potTeams]) => (
              <div key={potKey} className="mb-6">
                <h3 className="text-xl font-bold mb-3 text-blue-900">
                  {potKey.toUpperCase().replace('POT', 'Pot ')}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {potTeams.map(team => (
                    <button
                      key={team.name}
                      onClick={() => selectTeam(team)}
                      className="p-4 border-2 border-blue-300 rounded-lg hover:bg-blue-50 hover:border-blue-500 transition text-left"
                    >
                      <div className="text-2xl mb-1">{team.flag}</div>
                      <div className="font-semibold text-sm">{team.name}</div>
                      <div className="text-xs text-gray-500">Rank: {team.rank}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'knockout') {
    if (gameState === 'toss' || gameState === 'chooseCondition' || gameState === 'playing' || gameState === 'halftime') {
      // Reuse the same football game UI from group stage
      return renderFootballGame();
    }

    // Knockout bracket view
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-6">
            <Trophy className="inline text-yellow-400" size={50} />
            <h1 className="text-4xl font-bold text-white mb-2">
              {knockoutRound === 'r16' ? 'Round of 16' :
               knockoutRound === 'quarters' ? 'Quarter-Finals' :
               knockoutRound === 'semis' ? 'Semi-Finals' : 'FINAL'}
            </h1>
            <p className="text-blue-200">Your Team: {playerTeam.flag} {playerTeam.name}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 mb-6 text-center">
            <p className="text-xl font-semibold text-blue-700">{message}</p>
            {!currentMatch && !playerEliminated && (
              <button
                onClick={startKnockoutMatch}
                className="mt-4 bg-green-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-green-700"
              >
                Start Your Match
              </button>
            )}
          </div>

          {knockoutBracket && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-center mb-4 text-blue-900">Bracket</h2>
              
              {knockoutBracket.r16 && knockoutBracket.r16.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-2">Round of 16</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {knockoutBracket.r16.map((match, idx) => (
                      <div key={idx} className={`p-3 border-2 rounded ${
                        match.team1.name === playerTeam.name || match.team2.name === playerTeam.name ? 
                        'border-green-500 bg-green-50' : 'border-gray-300'
                      }`}>
                        <div className="text-sm font-semibold mb-1">{match.name}</div>
                        <div className="flex justify-between items-center">
                          <span>{match.team1.flag} {match.team1.name}</span>
                          <span className="font-bold">{match.score1 !== undefined ? match.score1 : '-'}</span>
                          {match.winner && match.winner.name === match.team1.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        <div className="flex justify-between items-center">
                          <span>{match.team2.flag} {match.team2.name}</span>
                          <span className="font-bold">{match.score2 !== undefined ? match.score2 : '-'}</span>
                          {match.winner && match.winner.name === match.team2.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        {match.penalties && <div className="text-xs text-red-600 text-center mt-1">Penalties</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {knockoutBracket.quarters && knockoutBracket.quarters.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-2">Quarter-Finals</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {knockoutBracket.quarters.map((match, idx) => (
                      <div key={idx} className={`p-3 border-2 rounded ${
                        match.team1.name === playerTeam.name || match.team2.name === playerTeam.name ? 
                        'border-green-500 bg-green-50' : 'border-gray-300'
                      }`}>
                        <div className="flex justify-between items-center">
                          <span>{match.team1.flag} {match.team1.name}</span>
                          <span className="font-bold">{match.score1 !== undefined ? match.score1 : '-'}</span>
                          {match.winner && match.winner.name === match.team1.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        <div className="flex justify-between items-center">
                          <span>{match.team2.flag} {match.team2.name}</span>
                          <span className="font-bold">{match.score2 !== undefined ? match.score2 : '-'}</span>
                          {match.winner && match.winner.name === match.team2.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        {match.penalties && <div className="text-xs text-red-600 text-center mt-1">Penalties</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {knockoutBracket.semis && knockoutBracket.semis.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-2">Semi-Finals</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {knockoutBracket.semis.map((match, idx) => (
                      <div key={idx} className={`p-3 border-2 rounded ${
                        match.team1.name === playerTeam.name || match.team2.name === playerTeam.name ? 
                        'border-green-500 bg-green-50' : 'border-gray-300'
                      }`}>
                        <div className="flex justify-between items-center">
                          <span>{match.team1.flag} {match.team1.name}</span>
                          <span className="font-bold">{match.score1 !== undefined ? match.score1 : '-'}</span>
                          {match.winner && match.winner.name === match.team1.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        <div className="flex justify-between items-center">
                          <span>{match.team2.flag} {match.team2.name}</span>
                          <span className="font-bold">{match.score2 !== undefined ? match.score2 : '-'}</span>
                          {match.winner && match.winner.name === match.team2.name && <span className="text-green-600 ml-2">✓</span>}
                        </div>
                        {match.penalties && <div className="text-xs text-red-600 text-center mt-1">Penalties</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {knockoutBracket.final && (
                <div className="mb-6">
                  <h3 className="font-bold text-xl mb-2 text-center text-yellow-600">🏆 FINAL 🏆</h3>
                  <div className={`p-4 border-4 rounded-lg ${
                    knockoutBracket.final.team1.name === playerTeam.name || knockoutBracket.final.team2.name === playerTeam.name ? 
                    'border-yellow-500 bg-yellow-50' : 'border-gray-300'
                  }`}>
                    <div className="flex justify-between items-center text-lg">
                      <span>{knockoutBracket.final.team1.flag} {knockoutBracket.final.team1.name}</span>
                      <span className="font-bold text-xl">{knockoutBracket.final.score1 !== undefined ? knockoutBracket.final.score1 : '-'}</span>
                      {knockoutBracket.final.winner && knockoutBracket.final.winner.name === knockoutBracket.final.team1.name && <span className="text-green-600 ml-2 text-2xl">✓</span>}
                    </div>
                    <div className="flex justify-between items-center text-lg">
                      <span>{knockoutBracket.final.team2.flag} {knockoutBracket.final.team2.name}</span>
                      <span className="font-bold text-xl">{knockoutBracket.final.score2 !== undefined ? knockoutBracket.final.score2 : '-'}</span>
                      {knockoutBracket.final.winner && knockoutBracket.final.winner.name === knockoutBracket.final.team2.name && <span className="text-green-600 ml-2 text-2xl">✓</span>}
                    </div>
                    {knockoutBracket.final.penalties && <div className="text-sm text-red-600 text-center mt-2 font-bold">Won on Penalties</div>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (stage === 'draw') {
    const potKey = `pot${currentPot}`;
    const currentTeams = availableTeams ? availableTeams[potKey] : [];

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6">
            <Trophy className="inline text-yellow-400" size={40} />
            <h1 className="text-3xl font-bold text-white mb-2">World Cup Draw</h1>
            <p className="text-blue-200">Your Team: {playerTeam.flag} {playerTeam.name}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
            <div className="text-center">
              <span className="text-2xl font-bold text-blue-900">Pot {currentPot}</span>
              <span className="text-gray-600 ml-3">({currentTeams.length} remaining)</span>
              <p className="text-lg font-semibold text-blue-700 mt-2">{message}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-center mb-4 text-blue-900">Draw Balls - Pot {currentPot}</h2>
              <div className="grid grid-cols-4 gap-4">
                {currentTeams.map((team, idx) => (
                  <button
                    key={idx}
                    onClick={drawTeam}
                    disabled={drawing}
                    className={`aspect-square rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white font-bold shadow-lg hover:scale-110 transition-transform disabled:opacity-50 flex items-center justify-center text-2xl ${
                      lastDrawn?.team.name === team.name ? 'ring-4 ring-yellow-400 scale-110' : ''
                    }`}
                  >
                    {currentPot}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-center mb-4 text-blue-900">Groups</h2>
              <div className="grid grid-cols-2 gap-3">
                {groups && Object.entries(groups).map(([groupKey, groupTeams]) => (
                  <div
                    key={groupKey}
                    className={`border-2 rounded-lg p-3 ${
                      lastDrawn?.group === groupKey ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
                    }`}
                  >
                    <h3 className="font-bold text-lg text-center mb-2 text-blue-900">Group {groupKey}</h3>
                    <div className="space-y-1">
                      {groupTeams.map((team, idx) => (
                        <div
                          key={idx}
                          className={`text-sm p-2 rounded ${
                            team.name === playerTeam.name ? 'bg-green-200 font-bold border-2 border-green-500' :
                            lastDrawn?.team.name === team.name ? 'bg-yellow-200 font-bold' : 'bg-gray-100'
                          }`}
                        >
                          {team.flag} {team.name}
                          {team.name === playerTeam.name && <span className="text-green-700 ml-2">★ YOU</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'groupStage') {
    if (gameState === 'toss') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-green-800 text-center mb-4">
              {playerTeam.name} vs {currentMatch.team2.name}
            </h2>
            <p className="text-center mb-6">Choose Odd or Even for the toss</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => performToss('odd')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                ODD
              </button>
              <button
                onClick={() => performToss('even')}
                className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700"
              >
                EVEN
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (gameState === 'chooseCondition') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-green-800 text-center mb-4">🎉 You won the toss!</h2>
            <p className="text-center mb-6">Choose your goal condition:</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => selectCondition('difference')}
                className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700"
              >
                1-Difference Goal
              </button>
              <button
                onClick={() => selectCondition('same')}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
              >
                Same Number Goal
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (gameState === 'playing') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-2xl p-6 mb-4">
              <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-green-800">
                  {playerTeam.flag} {playerTeam.name} vs {currentMatch.team2.flag} {currentMatch.team2.name}
                </h2>
                <p className="text-gray-600">Matchday {matchday} - Group {currentMatch.playerGroup}</p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg border-2 border-green-200 mb-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Clock className="text-green-700" size={20} />
                    <span className="font-bold text-lg">Half {half} - {currentTime}'</span>
                  </div>
                  <div className="text-3xl font-bold text-green-800">
                    {playerScore} - {botScore}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-300">
                  <h3 className="font-bold text-lg mb-2">{playerTeam.name}</h3>
                  <div className="text-sm text-gray-600 mb-2">
                    <Target size={16} className="inline mr-1" />
                    Goal: {playerCondition === 'difference' ? 'Difference = 1' : 'Same Number'}
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value)}
                    disabled={showBotNumber}
                    className="w-full p-3 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none text-center text-xl font-bold"
                    placeholder="0-10"
                    onKeyPress={(e) => e.key === 'Enter' && !showBotNumber && playRound()}
                  />
                </div>

                <div className="bg-red-50 p-4 rounded-lg border-2 border-red-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Bot size={20} />
                    <h3 className="font-bold text-lg">{currentMatch.team2.name}</h3>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <Target size={16} className="inline mr-1" />
                    Goal: {botCondition === 'difference' ? 'Difference = 1' : 'Same Number'}
                  </div>
                  <div className="w-full p-3 border-2 border-red-300 rounded-lg text-center text-xl font-bold bg-gray-100">
                    {showBotNumber ? botNumber : '?'}
                  </div>
                </div>
              </div>

              <button
                onClick={playRound}
                disabled={showBotNumber}
                className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition disabled:bg-gray-400"
              >
                {showBotNumber ? 'WAIT...' : 'PLAY ROUND'}
              </button>

              {lastResult && (
                <div className="bg-yellow-50 border-2 border-yellow-300 p-4 rounded-lg text-center font-semibold mt-4">
                  {lastResult}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (gameState === 'halftime') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-800 p-4 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
            <h2 className="text-3xl font-bold text-green-800 mb-4">HALF TIME</h2>
            <div className="text-5xl font-bold text-green-700 my-6">
              {playerScore} - {botScore}
            </div>
            <button
              onClick={startSecondHalf}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700"
            >
              Start Second Half
            </button>
          </div>
        </div>
      );
    }

    // Main group stage view
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6">
            <Trophy className="inline text-yellow-400" size={40} />
            <h1 className="text-3xl font-bold text-white mb-2">Group Stage - Matchday {matchday}</h1>
            <p className="text-blue-200">Your Team: {playerTeam.flag} {playerTeam.name}</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-4 mb-6 text-center">
            <p className="text-lg font-semibold text-blue-700">{message}</p>
            {!currentMatch && (
              <button
                onClick={startMatchday}
                className="mt-4 bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700"
              >
                Start Matchday {matchday}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {groupStandings && Object.entries(groupStandings).map(([groupKey, standings]) => (
              <div key={groupKey} className="bg-white rounded-lg shadow-lg p-4">
                <h3 className="text-xl font-bold text-center mb-3 text-blue-900">Group {groupKey}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b-2 border-gray-300">
                        <th className="text-left py-1 px-1">Team</th>
                        <th className="text-center py-1 px-1">P</th>
                        <th className="text-center py-1 px-1">W</th>
                        <th className="text-center py-1 px-1">D</th>
                        <th className="text-center py-1 px-1">L</th>
                        <th className="text-center py-1 px-1">GF</th>
                        <th className="text-center py-1 px-1">GA</th>
                        <th className="text-center py-1 px-1">GD</th>
                        <th className="text-center py-1 px-1 font-bold">Pts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings.map((team, idx) => (
                        <tr
                          key={idx}
                          className={`border-b border-gray-200 ${
                            team.name === playerTeam.name ? 'bg-green-100 font-bold' :
                            idx < 2 ? 'bg-blue-50' : 'bg-white'
                          }`}
                        >
                          <td className="py-2 px-1 text-left">
                            <div className="flex items-center gap-1">
                              <span className="text-base">{team.flag}</span>
                              <span className="text-xs whitespace-nowrap">{team.name}</span>
                            </div>
                          </td>
                          <td className="text-center py-2 px-1">{team.played}</td>
                          <td className="text-center py-2 px-1">{team.won}</td>
                          <td className="text-center py-2 px-1">{team.drawn}</td>
                          <td className="text-center py-2 px-1">{team.lost}</td>
                          <td className="text-center py-2 px-1">{team.gf}</td>
                          <td className="text-center py-2 px-1">{team.ga}</td>
                          <td className="text-center py-2 px-1">{team.gd > 0 ? '+' : ''}{team.gd}</td>
                          <td className="text-center py-2 px-1 font-bold">{team.pts}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-2xl w-full text-center">
          <Trophy className="inline text-yellow-400 mb-4" size={60} />
          <h1 className="text-4xl font-bold text-green-800 mb-4">Group Stage Complete!</h1>
          <p className="text-xl text-gray-700 mb-6">{message}</p>
          <p className="text-gray-600">Knockout stages coming in next update...</p>
        </div>
      </div>
    );
  }

  return null;
}