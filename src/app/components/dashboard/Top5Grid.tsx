import { Card } from "../ui/Card";
import { AlertTriangle, TrendingUp, Package, DollarSign } from "lucide-react";
import {
  excess,
  forecastRisk,
  profitability,
  stockouts,
} from "../../data/dashboardProducts";

const top5Data = {
  stockouts,
  excess,
  forecastRisk,
  profitability,
};

export function Top5Grid() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900 mb-4" style={{ fontFamily: 'Manrope' }}>
        Top 5 SKU Tahlil
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {/* Stockouts */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-danger-600" />
            <h3 className="font-semibold text-navy-900">Top 5 — Stockouts</h3>
          </div>
          <div className="space-y-3">
            {top5Data.stockouts.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-navy-900 truncate">{item.sku}</div>
                  <div className="text-xs text-text-secondary">{item.days} kun qoldi</div>
                </div>
                <div className="ml-4 w-16">
                  <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-danger-600 rounded-full"
                      style={{ width: `${100 - (item.days / 30) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Excess Stock */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-warning-600" />
            <h3 className="font-semibold text-navy-900">Top 5 — Excess Stock</h3>
          </div>
          <div className="space-y-3">
            {top5Data.excess.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-navy-900 truncate">{item.sku}</div>
                  <div className="text-xs text-text-secondary">{item.days} kun zaxira</div>
                </div>
                <div className="ml-4 w-16">
                  <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-warning-600 rounded-full"
                      style={{ width: `${(item.days / 180) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Forecast Risk */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-info-600" />
            <h3 className="font-semibold text-navy-900">Top 5 — Forecast Risk</h3>
          </div>
          <div className="space-y-3">
            {top5Data.forecastRisk.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-navy-900 truncate">{item.sku}</div>
                  <div className="text-xs text-text-secondary">{item.reason}</div>
                </div>
                <div className="ml-4">
                  <div className={`mono text-sm font-bold ${
                    item.risk > 70 ? "text-danger-600" :
                    item.risk > 50 ? "text-warning-600" :
                    "text-info-600"
                  }`}>
                    {item.risk}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Profitability */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-success-600" />
            <h3 className="font-semibold text-navy-900">Top 5 — Profitability</h3>
          </div>
          <div className="space-y-3">
            {top5Data.profitability.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-navy-900 truncate">{item.sku}</div>
                  <div className="text-xs text-text-secondary mono">
                    {(item.revenue / 1000000).toFixed(1)}M so'm
                  </div>
                </div>
                <div className="ml-4">
                  <div className="mono text-sm font-bold text-success-600">
                    {item.margin}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
