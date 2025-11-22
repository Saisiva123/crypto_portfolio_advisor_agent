import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Loader2, TrendingUp, Target, Clock } from "lucide-react";
import { mockPortfolios } from "../data/mockPortfolios";
import type { UserPortfolio } from "../types";
import { mem0Service } from "../services/mem0";

export function PortfolioSelection() {
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSelectUser = async (portfolio: UserPortfolio) => {
    setSelectedUser(portfolio.id);
    setLoading(true);

    try {
      // Add user portfolio to Mem0 memory
      await mem0Service.addUserPortfolio(portfolio.id, portfolio);
      
      // Navigate to chat screen with user ID
      navigate(`/chat/${portfolio.id}`, {
        state: { userName: portfolio.name },
      });
    } catch (error) {
      console.error("Failed to add memory:", error);
      alert("Failed to load user portfolio. Please try again.");
      setLoading(false);
      setSelectedUser(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Crypto Portfolio Advisor</h1>
          <p className="mt-1 text-sm text-gray-600">
            Select a portfolio to start personalized crypto investment advice
          </p>
        </div>
      </div>

      {/* Portfolio Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockPortfolios.map((portfolio) => (
            <button
              key={portfolio.id}
              onClick={() => handleSelectUser(portfolio)}
              disabled={loading && selectedUser === portfolio.id}
              className={`
                group relative bg-white rounded-xl p-5 
                border transition-all duration-200
                hover:border-gray-900 hover:shadow-lg
                ${
                  loading && selectedUser === portfolio.id
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                }
                ${selectedUser === portfolio.id ? "border-gray-900 shadow-lg" : "border-gray-200"}
              `}
            >
              {/* Loading Spinner */}
              {loading && selectedUser === portfolio.id && (
                <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-xl">
                  <Loader2 className="w-6 h-6 text-gray-900 animate-spin" />
                </div>
              )}

              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {portfolio.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">{portfolio.email}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-900 transition-colors flex-shrink-0" />
              </div>

              {/* Profile Info */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {/* Risk Profile */}
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Target className="w-3 h-3 text-purple-600" />
                    <span className="text-xs text-gray-600">Risk</span>
                  </div>
                  <span
                    className={`
                      inline-block px-1.5 py-0.5 rounded text-xs font-medium
                      ${
                        portfolio.risk_profile === "conservative"
                          ? "bg-green-100 text-green-800"
                          : portfolio.risk_profile === "moderate"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }
                    `}
                  >
                    {portfolio.risk_profile}
                  </span>
                </div>

                {/* Time Horizon */}
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Clock className="w-3 h-3 text-blue-600" />
                    <span className="text-xs text-gray-600">Horizon</span>
                  </div>
                  <p className="text-xs text-gray-900 font-medium">
                    {portfolio.time_horizon.replace('_', ' ')}
                  </p>
                </div>

                {/* Experience */}
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <TrendingUp className="w-3 h-3 text-green-600" />
                    <span className="text-xs text-gray-600">Level</span>
                  </div>
                  <p className="text-xs text-gray-900 font-medium capitalize">
                    {portfolio.experience_level}
                  </p>
                </div>
              </div>

              {/* Crypto Holdings */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-gray-600">Portfolio Allocation</span>
                </div>
                <div className="space-y-1.5">
                  {portfolio.portfolio.map((asset) => (
                    <div
                      key={asset.symbol}
                      className="flex items-center justify-between bg-gray-50 rounded-md px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-900">
                            {asset.symbol}
                          </p>
                          <p className="text-[10px] text-gray-500 truncate">
                            {asset.category}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <p className="text-xs font-bold text-gray-900">
                          {asset.allocation_pct}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
