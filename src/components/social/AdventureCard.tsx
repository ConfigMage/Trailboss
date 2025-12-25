import { useRef, useState } from 'react';
import { Download, Share2, Mountain, Route, TrendingUp, Calendar } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { DifficultyBadge } from '../ui/Badge';
import type { Trail } from '../../types';

interface AdventureCardProps {
  isOpen: boolean;
  onClose: () => void;
  trail: Trail;
}

export function AdventureCard({ isOpen, onClose, trail }: AdventureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [completedDate, setCompletedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [personalNote, setPersonalNote] = useState('');
  const [rating, setRating] = useState(5);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      // Dynamic import of html2canvas to reduce bundle size
      const html2canvas = (await import('html2canvas')).default;

      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: null,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `${trail.name.replace(/\s+/g, '-').toLowerCase()}-adventure.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('Failed to generate adventure card. Please try again.');
    }
  };

  const handleShare = async () => {
    if (!navigator.share) {
      alert('Sharing is not supported on this device');
      return;
    }

    try {
      await navigator.share({
        title: `${trail.name} - Trail Boss`,
        text: `Just hiked ${trail.name}! ${trail.distance_miles} miles with ${trail.elevation_gain_ft.toLocaleString()} ft of elevation gain.`,
        url: window.location.href,
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Adventure Card" size="lg">
      <div className="p-4 space-y-4">
        {/* Card Preview */}
        <div
          ref={cardRef}
          className="relative aspect-[9/16] max-w-sm mx-auto rounded-2xl overflow-hidden shadow-xl"
          style={{
            background: 'linear-gradient(135deg, #2D5A3D 0%, #1E3D29 50%, #4A90A4 100%)',
          }}
        >
          {/* Decorative mountain pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
              <polygon points="0,100 20,60 40,80 60,40 80,70 100,50 100,100" fill="white" />
              <polygon points="0,100 30,70 50,85 70,55 90,75 100,60 100,100" fill="white" opacity="0.5" />
            </svg>
          </div>

          <div className="relative h-full flex flex-col p-6 text-white">
            {/* Header */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
                <Mountain className="w-5 h-5" />
                <span className="font-medium">Trail Boss</span>
              </div>
            </div>

            {/* Trail name */}
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="text-3xl font-bold mb-2 drop-shadow-lg">{trail.name}</h2>
              <p className="text-white/80 mb-4">{trail.region}</p>

              <DifficultyBadge difficulty={trail.difficulty} />

              {/* Stats grid */}
              <div className="grid grid-cols-3 gap-4 mt-8 w-full max-w-xs">
                <div className="text-center">
                  <Route className="w-6 h-6 mx-auto mb-1 opacity-80" />
                  <div className="text-xl font-bold">{trail.distance_miles}</div>
                  <div className="text-xs opacity-70">miles</div>
                </div>
                <div className="text-center">
                  <TrendingUp className="w-6 h-6 mx-auto mb-1 opacity-80" />
                  <div className="text-xl font-bold">{trail.elevation_gain_ft.toLocaleString()}</div>
                  <div className="text-xs opacity-70">ft gain</div>
                </div>
                <div className="text-center">
                  <Mountain className="w-6 h-6 mx-auto mb-1 opacity-80" />
                  <div className="text-xl font-bold">{trail.high_point_ft.toLocaleString()}</div>
                  <div className="text-xs opacity-70">ft peak</div>
                </div>
              </div>

              {/* Personal note */}
              {personalNote && (
                <div className="mt-6 text-center max-w-xs">
                  <p className="text-sm italic opacity-90">"{personalNote}"</p>
                </div>
              )}

              {/* Rating */}
              <div className="mt-4 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-white/30'}`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-white/20">
              <div className="flex items-center gap-2 text-sm opacity-80">
                <Calendar className="w-4 h-4" />
                <span>{new Date(completedDate).toLocaleDateString()}</span>
              </div>
              <div className="text-xs opacity-60">trailboss.app</div>
            </div>
          </div>
        </div>

        {/* Customization options */}
        <div className="space-y-4 max-w-sm mx-auto">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Completed
            </label>
            <input
              type="date"
              value={completedDate}
              onChange={(e) => setCompletedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Personal Note (optional)
            </label>
            <input
              type="text"
              value={personalNote}
              onChange={(e) => setPersonalNote(e.target.value)}
              placeholder="Best views ever!"
              maxLength={100}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-3xl transition-colors ${
                    star <= rating ? 'text-yellow-400' : 'text-gray-300'
                  } hover:text-yellow-400`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button className="flex-1" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="secondary" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
