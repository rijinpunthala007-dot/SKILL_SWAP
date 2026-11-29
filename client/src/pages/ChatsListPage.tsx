import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { conversationsApi } from '../services/api.service';
import { ConversationSkeleton } from '../components/ui/Skeletons';
import { useAuthStore } from '../store/authStore';
import { formatDistanceToNow } from 'date-fns';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ChatsListPage() {
  useDocumentTitle('Messages — SkillSwap');
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => conversationsApi.getAll(),
    refetchInterval: 10000,
  });

  const conversations = data?.data?.data ?? [];

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">Messages</h1>
        <p className="text-neutral-300 text-sm mt-1">Your active skill exchange conversations</p>
      </div>

      {isLoading ? (
        <ConversationSkeleton />
      ) : conversations.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <MessageSquare className="w-12 h-12 text-neutral-100 mx-auto mb-3" />
          <h3 className="font-heading text-base font-semibold text-neutral-500">
            No conversations yet
          </h3>
          <p className="text-neutral-200 text-sm mt-2">
            Accept a skill exchange request to start messaging.
          </p>
          <Link to="/requests" className="btn-primary mt-4 inline-flex text-sm">
            View requests
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#E5E4DF] rounded-2xl overflow-hidden shadow-card divide-y divide-[#E5E4DF]">
          {conversations.map((conv) => {
            const other = conv.participants.find((p) => {
              const pId = p._id || (p as unknown as { id?: string }).id;
              const myId = user?.id || (user as unknown as { _id?: string })?._id;
              return String(pId) !== String(myId);
            });
            const hasUnread = (conv.unreadCount ?? 0) > 0;
            return (
              <button
                type="button"
                key={conv._id}
                id={`conv-${conv._id}`}
                onClick={() => navigate(`/chats/${conv._id}`)}
                className="w-full p-4 flex items-center gap-4 hover:bg-[#F5F4F0]/70 transition-colors duration-150 text-left group"
              >
                <div className="relative flex-shrink-0">
                  {other?.avatar ? (
                    <img
                      src={other.avatar}
                      alt={other.name}
                      loading="lazy"
                      decoding="async"
                      className="w-12 h-12 avatar"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#16302B] text-white flex items-center justify-center font-bold text-base">
                      {other?.name?.[0]}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#28A745] border-2 border-white" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-sm ${
                        hasUnread ? 'font-bold text-[#14231D]' : 'font-semibold text-[#14231D]'
                      }`}
                    >
                      {other?.name}
                    </p>
                    {conv.lastMessageAt && (
                      <p className="text-xs text-[#757D78] flex-shrink-0">
                        {formatDistanceToNow(new Date(conv.lastMessageAt), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                  <p
                    className={`text-sm truncate mt-0.5 ${
                      hasUnread ? 'font-medium text-[#14231D]' : 'text-[#4A544F]'
                    }`}
                  >
                    {conv.lastMessage ?? 'No messages yet'}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {hasUnread && (
                    <span className="px-2 min-w-[20px] h-5 rounded-full font-mono tabular-nums bg-[#16302B] text-white text-xs flex items-center justify-center font-semibold">
                      {conv.unreadCount}
                    </span>
                  )}
                  <ArrowRight className="w-4 h-4 text-[#757D78] group-hover:text-[#16302B] transition-colors duration-150" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
