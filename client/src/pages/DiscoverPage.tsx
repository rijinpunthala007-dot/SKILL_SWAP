import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Users, ArrowLeftRight } from 'lucide-react';
import { usersApi } from '../services/api.service';
import { UserCard } from '../components/profile/UserCard';
import { UserCardSkeleton } from '../components/ui/Skeletons';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const QUICK_SKILLS = [
  'All',
  'React',
  'Python',
  'UI/UX Design',
  'Node.js',
  'SQL',
  'DevOps',
  'Data Science',
];

export function DiscoverPage() {
  useDocumentTitle('Discover Peers — SkillSwap');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['users', 'search', debouncedSearch, page],
    queryFn: () => usersApi.searchUsers({ skill: debouncedSearch, page, limit: 12 }),
    placeholderData: (prev) => prev,
  });

  const { data: matchesData, isLoading: loadingMatches } = useQuery({
    queryKey: ['matches'],
    queryFn: () => usersApi.getMatches(),
    enabled: !debouncedSearch,
  });

  const users = data?.data?.data ?? [];
  const pagination = data?.data?.meta?.pagination;
  const topMatches = matchesData?.data?.data ?? [];

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const isSearching = Boolean(debouncedSearch);
  const displayUsers = isSearching ? users : topMatches.length > 0 ? topMatches : users;
  const isLoadingAny = isSearching ? isLoading || isFetching : loadingMatches || isLoading;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">
          Discover peers
        </h1>
        <p className="text-neutral-300 text-sm mt-1">
          Find students whose offered skills match what you want to learn.
        </p>
      </div>

      {/* Search bar */}
      <div className="relative mb-3">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-200 pointer-events-none" />
        <input
          type="text"
          id="discover-search"
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by skill, name, or bio..."
          className="input pl-10 py-3 text-sm"
        />
        {isFetching && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-[#8FB3A6] border-t-[#16302B] rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Quick-filter skill pills */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6">
        {QUICK_SKILLS.map((skill) => {
          const isSelected =
            skill === 'All'
              ? searchQuery.trim() === ''
              : searchQuery.trim().toLowerCase() === skill.toLowerCase();
          return (
            <button
              key={skill}
              type="button"
              onClick={() => {
                setSearchQuery(skill === 'All' ? '' : skill);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 active:scale-[0.985] active:border-[#3D5245]/40 transition-all duration-150 ${
                isSelected
                  ? 'bg-[#16302B] text-white border-[#16302B]'
                  : 'bg-white text-[#4A544F] border-[#E5E4DF] hover:border-[#8FB3A6] hover:text-[#14231D]'
              }`}
            >
              {skill}
            </button>
          );
        })}
      </div>

      {/* Section label */}
      <div className="flex items-center gap-2 mb-4">
        {isSearching ? (
          <>
            <Search className="w-4 h-4 text-neutral-200" />
            <h2 className="text-sm font-medium text-neutral-300">
              {isLoading
                ? 'Searching...'
                : `${users.length} result${users.length !== 1 ? 's' : ''} for "${debouncedSearch}"`}
            </h2>
          </>
        ) : (
          <>
            <ArrowLeftRight className="w-4 h-4 text-[#16302B]" />
            <h2 className="text-sm font-medium text-neutral-300">
              {topMatches.length > 0
                ? 'Best matches for your skill goals'
                : 'Recently joined users'}
            </h2>
          </>
        )}
      </div>

      {/* Results grid */}
      {isLoadingAny ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <UserCardSkeleton key={i} />
          ))}
        </div>
      ) : displayUsers.length === 0 ? (
        <div className="glass-card text-center py-16 px-4">
          <Users className="w-12 h-12 text-neutral-100 mx-auto mb-3" />
          {isSearching ? (
            <>
              <h3 className="font-heading text-base font-semibold text-neutral-500">
                No matching profiles
              </h3>
              <p className="text-neutral-200 text-sm mt-1">
                Try a different skill name or broader keyword.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-heading text-base font-semibold text-neutral-500">
                No users available yet
              </h3>
              <p className="text-neutral-200 text-sm mt-1">
                Add offered and wanted skills on your profile to improve matches.
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayUsers.map((scored) => (
              <UserCard key={scored.user._id} scoredUser={scored} />
            ))}
          </div>

          {/* Pagination (search results only) */}
          {isSearching && pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-sm px-5"
              >
                Previous
              </button>
              <span className="font-mono tabular-nums text-neutral-300 text-sm">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNextPage}
                className="btn-secondary text-sm px-5"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
