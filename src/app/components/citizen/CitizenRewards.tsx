import { useEffect, useState } from 'react';
import { Award, Star, Gift, TrendingUp, CheckCircle2, Loader2 } from 'lucide-react';
import { CitizenLayout } from './CitizenLayout';
import { BADGES, getBadge } from '../../data/mockData';
import { apiClient } from '../../../api/client';

const VOUCHERS = [
  { title: 'Amazon Pay Balance', value: '₹50', points: 500, partner: 'Amazon', color: 'bg-amber-50 border-amber-200' },
  { title: 'Swiggy Voucher', value: '₹100', points: 1000, partner: 'Swiggy', color: 'bg-orange-50 border-orange-200' },
  { title: 'Metro Card Topup', value: '₹100', points: 800, partner: 'BMTC/Metro', color: 'bg-blue-50 border-blue-200' },
  { title: 'BookMyShow Voucher', value: '₹200', points: 1500, partner: 'BookMyShow', color: 'bg-red-50 border-red-200' },
];

export function CitizenRewards() {
  
  const [points, setPoints] = useState(0);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/rewards/me')
      .then(res => {
        setPoints(res.data.total_points);
        setHistory(res.data.history);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const badge = getBadge(points);
  const nextBadge = badge ? BADGES[BADGES.indexOf(badge) + 1] : null;
  const progress = nextBadge ? Math.min(100, ((points - badge!.minPoints) / (nextBadge.minPoints - badge!.minPoints)) * 100) : 100;

  return (
    <CitizenLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Rewards & Recognition</h1>
        <p className="text-muted-foreground text-sm mt-1">Earn points for every verified complaint and redeem exciting rewards.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Points card */}
          <div className="bg-primary text-primary-foreground rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-primary-foreground/60 text-sm">Total Points</p>
                <p className="text-5xl font-bold text-accent">{points}</p>
              </div>
              <div className="text-center">
                <p className="text-4xl mb-1">{badge?.icon}</p>
                <p className="text-sm font-medium">{badge?.name}</p>
              </div>
            </div>
            {nextBadge && (
              <div>
                <div className="flex justify-between text-xs text-primary-foreground/60 mb-2">
                  <span>Next: {nextBadge.icon} {nextBadge.name}</span>
                  <span>{nextBadge.minPoints - points} pts to go</span>
                </div>
                <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* How to earn */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Star className="w-4 h-4 text-accent" /> How to Earn Points
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { action: 'Submit Complaint', pts: '+10 pts', desc: 'For every complaint filed' },
                { action: 'Complaint Verified', pts: '+50 pts', desc: 'When authorities verify' },
                { action: 'Complaint Resolved', pts: '+100 pts', desc: 'When issue is resolved' },
              ].map((item, i) => (
                <div key={i} className="bg-secondary/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-accent">{item.pts}</p>
                  <p className="font-medium text-foreground text-sm mt-1">{item.action}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Vouchers */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Gift className="w-4 h-4 text-accent" /> Redeem Rewards
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {VOUCHERS.map((v, i) => {
                const canRedeem = points >= v.points;
                return (
                  <div key={i} className={`rounded-lg border p-4 ${v.color}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-foreground">{v.title}</p>
                        <p className="text-sm text-muted-foreground">{v.partner}</p>
                      </div>
                      <p className="text-xl font-bold text-foreground">{v.value}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{v.points} points required</span>
                      <button
                        disabled={!canRedeem}
                        className={`text-xs px-3 py-1 rounded-md font-medium transition-colors ${
                          canRedeem
                            ? 'bg-primary text-primary-foreground hover:opacity-90'
                            : 'bg-secondary text-muted-foreground cursor-not-allowed'
                        }`}
                      >
                        {canRedeem ? 'Redeem' : 'Need more pts'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Badge progression */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-accent" /> Badge Levels
            </h3>
            <div className="space-y-3">
              {BADGES.map((b, i) => {
                const earned = points >= b.minPoints;
                const isCurrent = badge?.name === b.name;
                return (
                  <div key={i} className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                    isCurrent ? 'border-accent bg-accent/10' : earned ? 'border-border bg-secondary/30' : 'border-border opacity-40'
                  }`}>
                    <span className="text-2xl">{b.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{b.name}</p>
                      <p className="text-xs text-muted-foreground">{b.minPoints} points</p>
                    </div>
                    {earned && <CheckCircle2 className="w-4 h-4 text-accent" />}
                    {isCurrent && <span className="text-xs bg-accent text-white px-1.5 py-0.5 rounded">Current</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Points history */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" /> Points History
            </h3>
            <div className="space-y-2">
              {isLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : history.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No points history yet.</p>
              ) : (
                history.map((a, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                    <span className="text-lg">
                      {a.reason.toLowerCase().includes('resolve') ? '🏆' : a.reason.toLowerCase().includes('verif') ? '✅' : '📝'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground">{a.reason}</p>
                      <p className="text-xs text-muted-foreground">{new Date(a.earned_at).toLocaleDateString()}</p>
                    </div>
                    <span className="text-sm font-bold text-accent">+{a.points}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
