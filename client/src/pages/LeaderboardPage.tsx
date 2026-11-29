import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '../services/api.service';
import { Trophy, Flame, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function LeaderboardPage() {
  useDocumentTitle('Campus Leaderboard — SkillSwap');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', page],
    queryFn: () => leaderboardApi.getLeaderboard({ page, limit }),
  });

  const users = data?.data?.data?.users ?? [];
  const total = data?.data?.data?.total ?? 0;
  const totalPages = Math.ceil(total / limit);

  const showPodium = page === 1;
  const podiumUsers = showPodium ? users.slice(0, 3) : [];
  const listUsers = showPodium ? users.slice(3) : users;

  const getPodiumStyle = (index: number) => {
    switch (index) {
      case 0:
        return { border: 'border-warning-200' };
      case 1:
        return { border: 'border-neutral-100' };
      case 2:
        return { border: 'border-warning-100' };
      default:
        return { border: 'border-neutral-75' };
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <Trophy className="w-7 h-7 text-warning-300 shrink-0" />
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">
            Leaderboard
          </h1>
          <p className="text-neutral-300 text-sm mt-1">
            Rankings by verified quiz points, endorsements, and active streaks.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <div className="w-8 h-8 border-2 border-[#16302B] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Podium (Top 3 Users) */}
          {showPodium && podiumUsers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* 2nd Place */}
              {podiumUsers[1] && (() => {
                const style = getPodiumStyle(1);
                return (
                  <div
                    className={`glass-card p-5 border text-center transition-colors duration-150 ${style.border} md:order-1 order-2 md:h-48 flex flex-col justify-center`}
                  >
                    <div className="relative mx-auto mb-3">
                      <img
                        src={podiumUsers[1].avatar}
                        alt={podiumUsers[1].name}
                        loading="lazy"
                        decoding="async"
                        className="w-16 h-16 avatar ring-neutral-100 ring-2"
                      />
                      <span className="absolute -bottom-1 -right-1 px-2 min-w-[24px] h-5 rounded-full font-mono tabular-nums bg-neutral-75 text-neutral-500 text-xs font-semibold flex items-center justify-center border border-white">
                        #2
                      </span>
                    </div>
                    <Link
                      to={`/profile/${podiumUsers[1]._id}`}
                      className="font-semibold text-neutral-500 hover:text-[#16302B] block truncate text-base transition-colors duration-150"
                    >
                      {podiumUsers[1].name}
                    </Link>
                    <p className="text-xs text-neutral-200 mt-1 truncate">
                      {podiumUsers[1].bio || 'No bio yet'}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-neutral-400 font-mono tabular-nums font-bold text-sm">
                      <Star className="w-4 h-4 fill-current text-neutral-200" />
                      {podiumUsers[1].points} XP
                    </div>
                  </div>
                );
              })()}

              {/* 1st Place */}
              {podiumUsers[0] && (() => {
                const style = getPodiumStyle(0);
                return (
                  <div
                    className={`glass-card p-6 border text-center transition-colors duration-150 ${style.border} md:order-2 order-1 md:h-56 flex flex-col justify-center relative shadow-card-hover`}
                  >
                    <div className="mx-auto mb-2 px-3 py-0.5 rounded-full bg-[#16302B] text-white text-xs font-mono font-semibold w-fit">
                      #1 Top Peer
                    </div>
                    <div className="relative mx-auto mb-3">
                      <img
                        src={podiumUsers[0].avatar}
                        alt={podiumUsers[0].name}
                        loading="lazy"
                        decoding="async"
                        className="w-16 h-16 avatar ring-2 ring-[#C2D6CE]"
                      />
                    </div>
                    <Link
                      to={`/profile/${podiumUsers[0]._id}`}
                      className="font-bold text-neutral-500 hover:text-[#16302B] block truncate text-lg transition-colors duration-150"
                    >
                      {podiumUsers[0].name}
                    </Link>
                    <p className="text-xs text-neutral-200 mt-1 truncate">
                      {podiumUsers[0].bio || 'No bio yet'}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-warning-400 font-mono tabular-nums font-bold text-base">
                      <Star className="w-4 h-4 fill-current text-warning-300" />
                      {podiumUsers[0].points} XP
                    </div>
                  </div>
                );
              })()}

              {/* 3rd Place */}
              {podiumUsers[2] && (() => {
                const style = getPodiumStyle(2);
                return (
                  <div
                    className={`glass-card p-5 border text-center transition-colors duration-150 ${style.border} md:order-3 order-3 md:h-44 flex flex-col justify-center`}
                  >
                    <div className="relative mx-auto mb-3">
                      <img
                        src={podiumUsers[2].avatar}
                        alt={podiumUsers[2].name}
                        loading="lazy"
                        decoding="async"
                        className="w-14 h-14 avatar ring-2 ring-warning-100"
                      />
                      <span className="absolute -bottom-1 -right-1 px-2 min-w-[24px] h-5 rounded-full font-mono tabular-nums bg-warning-100 text-warning-500 text-xs font-semibold flex items-center justify-center border border-white">
                        #3
                      </span>
                    </div>
                    <Link
                      to={`/profile/${podiumUsers[2]._id}`}
                      className="font-semibold text-neutral-500 hover:text-[#16302B] block truncate text-base transition-colors duration-150"
                    >
                      {podiumUsers[2].name}
                    </Link>
                    <p className="text-xs text-neutral-200 mt-1 truncate">
                      {podiumUsers[2].bio || 'No bio yet'}
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-1.5 text-warning-400 font-mono tabular-nums font-bold text-sm">
                      <Star className="w-4 h-4 fill-current text-warning-300" />
                      {podiumUsers[2].points} XP
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* List Table */}
          {listUsers.length > 0 && (
            <div className="glass-card overflow-x-auto">
              <div className="px-4 py-2.5 bg-[#F5F4F0] border-b border-[#E5E4DF] flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#757D78]">
                <div className="flex items-center gap-4">
                  <span className="w-8 text-center">Rank</span>
                  <span>Student</span>
                </div>
                <div className="flex items-center gap-4">
                  <span>Streak</span>
                  <span className="w-20 text-right">XP</span>
                </div>
              </div>
              <div className="divide-y divide-[#E5E4DF]">
                {listUsers.map((user, idx) => {
                  const rank = showPodium ? idx + 4 : (page - 1) * limit + idx + 1;
                  return (
                    <div
                      key={user._id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-50 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="w-8 text-center font-mono tabular-nums font-semibold text-neutral-200 text-sm">
                          #{rank}
                        </span>
                        <Link to={`/profile/${user._id}`} className="shrink-0">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            loading="lazy"
                            decoding="async"
                            className="w-10 h-10 avatar"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/profile/${user._id}`}
                            className="font-medium text-neutral-500 hover:text-[#16302B] block truncate text-sm transition-colors duration-150"
                          >
                            {user.name}
                          </Link>
                          {user.bio && (
                            <p className="text-xs text-neutral-200 truncate max-w-md">{user.bio}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        {user.streakCount !== undefined && user.streakCount > 0 && (
                          <div className="flex items-center gap-1 text-warning-500 font-mono tabular-nums font-medium text-xs bg-warning-50 px-2.5 py-1 rounded-full border border-warning-200">
                            <Flame className="w-3.5 h-3.5 fill-current text-warning-300" />
                            {user.streakCount}d
                          </div>
                        )}

                        <div className="text-neutral-500 font-mono tabular-nums font-semibold text-sm w-20 text-right flex items-center justify-end gap-1">
                          <Star className="w-3.5 h-3.5 text-warning-300 fill-current" />
                          {user.points}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center pt-4">
              <button
                type="button"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="btn-secondary px-4 py-1.5 text-xs flex items-center gap-1 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="font-mono tabular-nums text-neutral-300 text-xs">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="btn-secondary px-4 py-1.5 text-xs flex items-center gap-1 disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
