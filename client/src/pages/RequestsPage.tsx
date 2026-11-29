import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, X, ArrowUpRight, Clock, Inbox } from 'lucide-react';
import { requestsApi } from '../services/api.service';
import { UserCardSkeleton } from '../components/ui/Skeletons';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import clsx from 'clsx';

type Tab = 'incoming' | 'outgoing';

const STATUS_BADGE: Record<string, string> = {
  pending: 'badge-warning',
  accepted: 'badge-success',
  rejected: 'badge-error',
};

export function RequestsPage() {
  useDocumentTitle('Exchange Requests — SkillSwap');
  const [activeTab, setActiveTab] = useState<Tab>('incoming');
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: incomingData, isLoading: loadingIn } = useQuery({
    queryKey: ['requests', 'incoming'],
    queryFn: () => requestsApi.getIncoming(),
  });

  const { data: outgoingData, isLoading: loadingOut } = useQuery({
    queryKey: ['requests', 'outgoing'],
    queryFn: () => requestsApi.getOutgoing(),
  });

  const acceptMutation = useMutation({
    mutationFn: (id: string) => requestsApi.accept(id),
    onSuccess: () => {
      toast.success('Request accepted. Conversation created.');
      qc.invalidateQueries({ queryKey: ['requests'] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Failed to accept';
      toast.error(msg);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => requestsApi.reject(id),
    onSuccess: () => {
      toast.success('Request declined');
      qc.invalidateQueries({ queryKey: ['requests'] });
    },
  });

  const incoming = incomingData?.data?.data ?? [];
  const outgoing = outgoingData?.data?.data ?? [];
  const pendingIn = incoming.filter((r) => r.status === 'pending').length;

  const isLoading = activeTab === 'incoming' ? loadingIn : loadingOut;
  const requests = activeTab === 'incoming' ? incoming : outgoing;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-neutral-500">
          Exchange requests
        </h1>
        <p className="text-neutral-300 text-sm mt-1">
          Review incoming proposals and track outgoing requests.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[#EAE9E4] rounded-full mb-6 w-fit">
        <button
          type="button"
          id="tab-incoming"
          onClick={() => setActiveTab('incoming')}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-150',
            activeTab === 'incoming'
              ? 'bg-[#16302B] text-white shadow-sm'
              : 'text-[#4A544F] hover:text-[#14231D]'
          )}
        >
          <Inbox className="w-4 h-4" />
          Incoming
          {pendingIn > 0 && (
            <span
              className={clsx(
                'px-2 min-w-[20px] h-5 rounded-full font-mono tabular-nums text-xs flex items-center justify-center font-semibold',
                activeTab === 'incoming'
                  ? 'bg-white text-[#16302B]'
                  : 'bg-[#FFFAE6] text-[#664400] border border-[#FFE58F]'
              )}
            >
              {pendingIn}
            </span>
          )}
        </button>
        <button
          type="button"
          id="tab-outgoing"
          onClick={() => setActiveTab('outgoing')}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-150',
            activeTab === 'outgoing'
              ? 'bg-[#16302B] text-white shadow-sm'
              : 'text-[#4A544F] hover:text-[#14231D]'
          )}
        >
          <ArrowUpRight className="w-4 h-4" />
          Outgoing
        </button>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <UserCardSkeleton key={i} />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16 px-4 glass-card">
          <Bell className="w-12 h-12 text-neutral-100 mx-auto mb-3" />
          <h3 className="font-heading text-base font-semibold text-neutral-500">
            No {activeTab} requests
          </h3>
          <p className="text-neutral-200 text-sm mt-1">
            {activeTab === 'incoming'
              ? 'Incoming swap proposals from classmates appear here.'
              : 'Visit Discover to find peers and send swap requests.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const otherUser = activeTab === 'incoming' ? req.fromUser : req.toUser;
            return (
              <div key={req._id} className="glass-card p-5">
                <div className="flex items-start gap-4">
                  {otherUser.avatar ? (
                    <img
                      src={otherUser.avatar}
                      alt={otherUser.name}
                      loading="lazy"
                      decoding="async"
                      className="w-12 h-12 avatar flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#16302B] text-white flex items-center justify-center font-bold flex-shrink-0">
                      {otherUser.name[0]}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/profile/${otherUser._id}`}
                        className="font-semibold text-neutral-500 hover:text-[#16302B] transition-colors duration-150"
                      >
                        {otherUser.name}
                      </Link>
                      <span className={STATUS_BADGE[req.status] ?? 'badge-brand'}>
                        {req.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-xs text-[#757D78]">Skill:</span>
                      <span className="bg-[#EBF2EF] text-[#16302B] border border-[#C2D6CE] text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {req.matchedSkill}
                      </span>
                    </div>
                    {req.message && (
                      <p className="text-sm text-[#4A544F] mt-2.5 border-l-2 border-[#C2D6CE] pl-3 italic">
                        "{req.message}"
                      </p>
                    )}
                    <p className="text-xs text-neutral-200 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    {activeTab === 'incoming' && req.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => acceptMutation.mutate(req._id)}
                          disabled={acceptMutation.isPending}
                          className="btn-primary bg-[#16302B] hover:bg-[#0F221E] text-white text-xs px-4 py-2"
                          id={`accept-${req._id}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectMutation.mutate(req._id)}
                          disabled={rejectMutation.isPending}
                          className="btn-danger text-xs px-4 py-2"
                          id={`reject-${req._id}`}
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </>
                    )}
                    {req.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => navigate('/chats')}
                        className="btn-secondary text-xs px-4 py-2"
                      >
                        Open chat
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
