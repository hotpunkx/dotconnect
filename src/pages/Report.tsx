import { TopBar } from '../components/TopBar';
import { ProgressBar } from '../components/ProgressBar';
import { useLocalStorage } from '../hooks/useLocalStorage';

export function Report() {
  const [history] = useLocalStorage<any[]>('gameHistory', []);

  return (
    <div className="h-full w-full pb-16 pt-16 flex flex-col overflow-hidden">
      <TopBar title="Report Card" />
      <main className="flex-1 p-4 w-full flex flex-col animate-fadeIn overflow-y-auto no-scrollbar pb-10">
        <h2 className="text-3xl font-bold text-[var(--color-paint-3)] mb-4 transform -rotate-2">Grades & History</h2>
        
        {history.length === 0 ? (
          <div className="text-center p-8 chalk-box text-2xl text-[var(--color-paint-2)] transform rotate-1">
            No drawings yet. Get to class!
          </div>
        ) : (
          <div className="space-y-4">
            {history.slice(0, 3).map((run: any, i: number) => {
              const date = new Date(run.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              return (
                <div key={run.id} className={`paper-box animate-fadeIn ${i % 2 === 0 ? 'transform rotate-1' : 'transform -rotate-[1deg]'}`}>
                  <div className="flex justify-between items-start mb-3 border-b-2 border-[var(--color-paint-5)] pb-2">
                    <div>
                      <span className="text-lg font-bold bg-[var(--color-paint-3)] text-[var(--color-paint-6)] px-2 py-0.5 rounded-sm inline-block shadow-sm mb-1 border-2 border-[var(--color-paint-6)]">
                         {run.difficulty}
                      </span>
                      <div className="text-md text-[var(--color-paint-5)]">{date}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-[var(--color-paint-6)]">{run.finalTime.toFixed(1)}s</div>
                      <div className="text-lg font-bold text-[var(--color-paint-4)]">{run.rating}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4 text-xl">
                    <div className="flex flex-col">
                      <span className="text-[var(--color-paint-5)] text-lg leading-none">Drawing Time</span>
                      <span className="text-[var(--color-paint-6)] font-bold">{run.completionTime.toFixed(1)}s</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[var(--color-paint-5)] text-lg leading-none">Mistakes</span>
                      <span className="text-red-600 font-bold">{run.wrongTaps}</span>
                    </div>
                  </div>
                  
                  <ProgressBar percent={run.score} label={`Grade: ${run.score}/100`} />
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  );
}
