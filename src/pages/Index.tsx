import { useSeoMeta } from '@unhead/react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Index = () => {
  useSeoMeta({
    title: 'Classic Pong Game',
    description: 'Play classic Pong with keyboard controls against an AI opponent.',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-slate-700 bg-slate-900/50 backdrop-blur">
        <CardHeader className="text-center space-y-4">
          <CardTitle className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Classic Pong
          </CardTitle>
          <CardDescription className="text-lg text-slate-300">
            Experience the timeless arcade classic with smooth gameplay and an intelligent AI opponent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-slate-800/50 rounded-lg p-6 space-y-4 border border-slate-700">
            <h3 className="text-xl font-semibold text-blue-400 mb-3">How to Play</h3>
            <div className="space-y-3 text-slate-300">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                  1
                </div>
                <p>Use <kbd className="px-2 py-1 bg-slate-700 rounded text-blue-400 font-mono text-sm">W</kbd> / <kbd className="px-2 py-1 bg-slate-700 rounded text-blue-400 font-mono text-sm">S</kbd> or <kbd className="px-2 py-1 bg-slate-700 rounded text-blue-400 font-mono text-sm">↑</kbd> / <kbd className="px-2 py-1 bg-slate-700 rounded text-blue-400 font-mono text-sm">↓</kbd> keys to move your paddle up and down</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                  2
                </div>
                <p>Keep the ball from getting past your paddle</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                  3
                </div>
                <p>Score points by getting the ball past the AI's paddle</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                  4
                </div>
                <p>Press <kbd className="px-2 py-1 bg-slate-700 rounded text-blue-400 font-mono text-sm">Space</kbd> to pause the game at any time</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <Link to="/pong" className="w-full">
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold text-lg h-14 shadow-lg shadow-blue-500/50 hover:shadow-xl hover:shadow-purple-500/50 transition-all"
              >
                Start Playing
              </Button>
            </Link>

            <p className="text-xs text-slate-500 text-center">
              Vibed with{' '}
              <a
                href="https://shakespeare.diy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 transition-colors"
              >
                Shakespeare
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Index;
