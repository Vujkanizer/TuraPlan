import { useEffect, useState } from "react";
import { getOrdersByRegion } from "../api/client.js";
import { formatDate, formatNumber } from "../format.js";

// Nerazporejena naročila po regijah, da disponent oceni potrebo po vozilih (US-09)
export default function RegionsPage() {
  const [regions, setRegions] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    getOrdersByRegion()
      .then((data) => {
        if (!current) return;
        setError("");
        setRegions(data.regions);
      })
      .catch((err) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, []);

  return (
    <>
      <h1 className="h3">Nerazporejena naročila po regijah</h1>
      <p className="text-muted">Samo nova in nedostavljena naročila. Zamuda pomeni, da je rok odpreme že mimo.</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {!error && regions === null && <p className="text-muted">Nalagam …</p>}
      {!error && regions !== null && regions.length === 0 && (
        <div className="alert alert-secondary">Ni nerazporejenih naročil.</div>
      )}
      {!error && regions !== null && regions.map((region) => (
        <div className="card table-responsive mb-3" key={region.region}>
          <div className="card-header">
            {region.region} · {region.order_count} naročil · {formatNumber(region.total_weight_kg)} kg · {formatNumber(region.total_pallets)} palet
          </div>
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Naročilo</th>
                <th>Stranka</th>
                <th>Rok</th>
                <th>Teža</th>
                <th>Palete</th>
                <th>Oznaka</th>
              </tr>
            </thead>
            <tbody>
              {region.orders.map((order) => (
                <tr key={order.id} className={order.is_late ? "table-danger" : undefined}>
                  <td>{order.number}</td>
                  <td>{order.customer}</td>
                  <td>{formatDate(order.dispatch_deadline)}</td>
                  <td>{formatNumber(order.weight_kg)} kg</td>
                  <td>{formatNumber(order.pallets)}</td>
                  <td>
                    {order.is_late && <span className="text-danger fw-semibold">zamuda</span>}
                    {order.status === "NOT_DELIVERED" && (
                      <span>
                        {order.is_late ? " · " : ""}
                        nedostavljeno{order.not_delivered_reason ? `: ${order.not_delivered_reason}` : ""}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
