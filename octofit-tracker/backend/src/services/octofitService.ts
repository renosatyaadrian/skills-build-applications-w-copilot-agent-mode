import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = input as Record<string, unknown>;
  const { userId, teamId, type, minutes } = body;

  if (!userId || !teamId || !type || minutes === undefined) {
    throw Object.assign(new Error('Missing required fields'), { status: 400 });
  }

  if (!mongoose.Types.ObjectId.isValid(String(userId))) {
    throw Object.assign(new Error('Invalid user ID'), { status: 400 });
  }

  if (!mongoose.Types.ObjectId.isValid(String(teamId))) {
    throw Object.assign(new Error('Invalid team ID'), { status: 400 });
  }

  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 400 });
  }

  const team = await Team.findById(teamId);
  if (!team) {
    throw Object.assign(new Error('Team not found'), { status: 400 });
  }

  const points = typeof minutes === 'number' ? Math.round(minutes) : 0;

  return Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const body = input as Record<string, unknown>;
  const { name, mascot, members } = body;

  if (!name) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }

  return Team.create({
    name,
    mascot,
    members: Array.isArray(members) ? members : [],
  });
}

export async function getLeaderboard() {
  const teams = await Team.find().lean();
  const activities = await Activity.find().lean();

  const teamPoints = new Map<string, number>();
  for (const activity of activities) {
    const teamId = String(activity.team);
    teamPoints.set(teamId, (teamPoints.get(teamId) || 0) + (activity.points || 0));
  }

  const leaderboard = teams
    .map((team) => ({
      teamId: String(team._id),
      teamName: team.name,
      totalPoints: teamPoints.get(String(team._id)) || 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, index) => ({
      teamName: entry.teamName,
      totalPoints: entry.totalPoints,
      rank: index + 1,
    }));

  return leaderboard;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const activities = await Activity.find({ user: user._id }).lean();
  const workouts = await Workout.find().lean();

  if (workouts.length === 0) {
    return [];
  }

  let targetFocus = user.fitnessGoal;

  if (activities.length > 0) {
    const typeCounts = new Map<string, number>();
    for (const activity of activities) {
      typeCounts.set(activity.type, (typeCounts.get(activity.type) || 0) + 1);
    }

    const mostCommon = Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    if (mostCommon) {
      const activityType = mostCommon[0];
      if (activityType === 'run') targetFocus = 'endurance';
      else if (activityType === 'strength') targetFocus = 'strength';
      else if (activityType === 'cycle') targetFocus = 'endurance';
    }
  }

  const matchedWorkouts = workouts.filter((w) => w.focus === targetFocus);
  const workoutToSuggest = matchedWorkouts.length > 0 ? matchedWorkouts[0] : workouts[0];

  const reason =
    activities.length > 0
      ? `Matches your ${targetFocus} activity pattern`
      : `Aligns with your ${user.fitnessGoal} goal`;

  return [
    {
      title: workoutToSuggest.title,
      focus: workoutToSuggest.focus,
      minutes: workoutToSuggest.minutes,
      difficulty: workoutToSuggest.difficulty,
      reason,
    },
  ];
}

export { User };
