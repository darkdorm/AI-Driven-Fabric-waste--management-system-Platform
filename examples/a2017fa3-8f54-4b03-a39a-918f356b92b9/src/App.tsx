import React, { useState } from 'react';
import { Heart, Users, Sun, Coffee, Briefcase, PartyPopper } from 'lucide-react';

type Mood = '开心' | '悲伤' | '兴奋' | '疲惫' | '严肃' | '放松';
type Occasion = '约会' | '社交聚会' | '工作' | '休闲' | '派对' | '商务会议';

interface Outfit {
  tops: string[];
  bottoms: string[];
  shoes: string[];
  accessories: string[];
}

const outfitRecommendations: Record<string, Record<Mood, Record<Occasion, Outfit>>> = {
  male: {
    开心: {
      约会: {
        tops: ['白色修身衬衫', '浅蓝色针织衫'],
        bottoms: ['深色修身牛仔裤', '卡其色休闲裤'],
        shoes: ['棕色皮鞋', '白色运动鞋'],
        accessories: ['皮带', '简约手表']
      },
      社交聚会: {
        tops: ['polo衫', '休闲衬衫'],
        bottoms: ['休闲裤', '直筒牛仔裤'],
        shoes: ['帆布鞋', '休闲皮鞋'],
        accessories: ['手表', '墨镜']
      },
      // ... 其他场合的搭配
      工作: {
        tops: ['商务衬衫', '西装外套'],
        bottoms: ['西装裤', '正装裤'],
        shoes: ['正装皮鞋'],
        accessories: ['领带', '皮带']
      },
      休闲: {
        tops: ['T恤', '卫衣'],
        bottoms: ['运动裤', '牛仔裤'],
        shoes: ['运动鞋'],
        accessories: ['棒球帽', '运动手表']
      },
      派对: {
        tops: ['印花T恤', '夹克'],
        bottoms: ['修身牛仔裤'],
        shoes: ['时尚运动鞋'],
        accessories: ['项链', '手环']
      },
      商务会议: {
        tops: ['正装衬衫', '西装'],
        bottoms: ['西装裤'],
        shoes: ['黑色皮鞋'],
        accessories: ['领带', '袖扣']
      }
    },
    // ... 其他心情的搭配
    悲伤: {
      约会: {
        tops: ['深色毛衣', '灰色衬衫'],
        bottoms: ['深色牛仔裤'],
        shoes: ['深色皮鞋'],
        accessories: ['简约手表']
      },
      // ... 其他场合
      社交聚会: {
        tops: ['深色polo衫'],
        bottoms: ['休闲裤'],
        shoes: ['休闲鞋'],
        accessories: ['手表']
      },
      工作: {
        tops: ['深色衬衫'],
        bottoms: ['西装裤'],
        shoes: ['正装皮鞋'],
        accessories: ['领带']
      },
      休闲: {
        tops: ['舒适卫衣'],
        bottoms: ['运动裤'],
        shoes: ['运动鞋'],
        accessories: ['耳机']
      },
      派对: {
        tops: ['深色T恤'],
        bottoms: ['牛仔裤'],
        shoes: ['运动鞋'],
        accessories: ['手环']
      },
      商务会议: {
        tops: ['深色西装'],
        bottoms: ['西装裤'],
        shoes: ['正装皮鞋'],
        accessories: ['领带']
      }
    },
    // ... 其他心情
    兴奋: {
      约会: {
        tops: ['亮色衬衫'],
        bottoms: ['修身牛仔裤'],
        shoes: ['时尚运动鞋'],
        accessories: ['手表', '项链']
      },
      // ... 其他场合
      社交聚会: {
        tops: ['印花T恤'],
        bottoms: ['休闲裤'],
        shoes: ['帆布鞋'],
        accessories: ['墨镜']
      },
      工作: {
        tops: ['浅色衬衫'],
        bottoms: ['西装裤'],
        shoes: ['棕色皮鞋'],
        accessories: ['领带']
      },
      休闲: {
        tops: ['图案T恤'],
        bottoms: ['短裤'],
        shoes: ['运动鞋'],
        accessories: ['棒球帽']
      },
      派对: {
        tops: ['亮色外套'],
        bottoms: ['修身裤'],
        shoes: ['时尚运动鞋'],
        accessories: ['项链']
      },
      商务会议: {
        tops: ['浅色西装'],
        bottoms: ['西装裤'],
        shoes: ['正装皮鞋'],
        accessories: ['领带夹']
      }
    }
  },
  female: {
    开心: {
      约会: {
        tops: ['碎花连衣裙', '针织上衣'],
        bottoms: ['百褶裙', 'A字裙'],
        shoes: ['高跟鞋', '芭蕾平底鞋'],
        accessories: ['项链', '手提包']
      },
      社交聚会: {
        tops: ['雪纺衫', '针织衫'],
        bottoms: ['牛仔裤', '休闲裤'],
        shoes: ['平底鞋', '休闲鞋'],
        accessories: ['手表', '太阳镜']
      },
      工作: {
        tops: ['衬衫', '西装外套'],
        bottoms: ['铅笔裙', '西装裤'],
        shoes: ['中跟鞋'],
        accessories: ['手提包', '项链']
      },
      休闲: {
        tops: ['T恤', '卫衣'],
        bottoms: ['运动裤', '牛仔裤'],
        shoes: ['运动鞋'],
        accessories: ['帽子', '双肩包']
      },
      派对: {
        tops: ['亮片上衣', '小礼服'],
        bottoms: ['短裙'],
        shoes: ['高跟鞋'],
        accessories: ['手拿包', '耳环']
      },
      商务会议: {
        tops: ['西装套装'],
        bottoms: ['铅笔裙'],
        shoes: ['正装高跟鞋'],
        accessories: ['公文包', '胸针']
      }
    },
    // ... 其他心情的搭配
    悲伤: {
      约会: {
        tops: ['舒适毛衣', '针织衫'],
        bottoms: ['牛仔裤'],
        shoes: ['平底鞋'],
        accessories: ['小包']
      },
      // ... 其他场合
      社交聚会: {
        tops: ['宽松上衣'],
        bottoms: ['休闲裤'],
        shoes: ['平底鞋'],
        accessories: ['手表']
      },
      工作: {
        tops: ['深色衬衫'],
        bottoms: ['西装裤'],
        shoes: ['低跟鞋'],
        accessories: ['手提包']
      },
      休闲: {
        tops: ['oversized卫衣'],
        bottoms: ['运动裤'],
        shoes: ['运动鞋'],
        accessories: ['耳机']
      },
      派对: {
        tops: ['简约上衣'],
        bottoms: ['牛仔裤'],
        shoes: ['平底鞋'],
        accessories: ['手链']
      },
      商务会议: {
        tops: ['深色西装'],
        bottoms: ['铅笔裙'],
        shoes: ['中跟鞋'],
        accessories: ['公文包']
      }
    }
  }
};

function App() {
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [mood, setMood] = useState<Mood>('开心');
  const [occasion, setOccasion] = useState<Occasion>('约会');
  const [outfit, setOutfit] = useState<Outfit | null>(null);

  const getRecommendation = () => {
    const recommendation = outfitRecommendations[gender]?.[mood]?.[occasion];
    setOutfit(recommendation);
  };

  const getMoodIcon = (currentMood: Mood) => {
    switch (currentMood) {
      case '开心':
        return <Sun className="w-5 h-5" />;
      case '悲伤':
        return <Heart className="w-5 h-5" />;
      case '兴奋':
        return <PartyPopper className="w-5 h-5" />;
      case '疲惫':
        return <Coffee className="w-5 h-5" />;
      case '严肃':
        return <Briefcase className="w-5 h-5" />;
      case '放松':
        return <Users className="w-5 h-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center mb-8 text-purple-800">穿搭推荐助手</h1>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-lg font-medium text-gray-700">选择性别</label>
            <div className="flex gap-4">
              <button
                onClick={() => setGender('male')}
                className={`flex-1 py-3 px-6 rounded-lg ${
                  gender === 'male'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                男士
              </button>
              <button
                onClick={() => setGender('female')}
                className={`flex-1 py-3 px-6 rounded-lg ${
                  gender === 'female'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                女士
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-lg font-medium text-gray-700">当前心情</label>
            <div className="grid grid-cols-3 gap-3">
              {(['开心', '悲伤', '兴奋', '疲惫', '严肃', '放松'] as Mood[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`py-3 px-4 rounded-lg flex items-center justify-center gap-2 ${
                    mood === m
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {getMoodIcon(m)}
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-lg font-medium text-gray-700">场合</label>
            <div className="grid grid-cols-3 gap-3">
              {(['约会', '社交聚会', '工作', '休闲', '派对', '商务会议'] as Occasion[]).map((o) => (
                <button
                  key={o}
                  onClick={() => setOccasion(o)}
                  className={`py-3 px-4 rounded-lg ${
                    occasion === o
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={getRecommendation}
            className="w-full py-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            获取穿搭推荐
          </button>

          {outfit && (
            <div className="mt-8 p-6 bg-purple-50 rounded-lg">
              <h2 className="text-xl font-semibold text-purple-800 mb-4">推荐搭配</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-purple-700">上装</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {outfit.tops.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-purple-700">下装</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {outfit.bottoms.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-purple-700">鞋子</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {outfit.shoes.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-medium text-purple-700">配饰</h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {outfit.accessories.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;