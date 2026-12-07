import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getVehicleUtilization } from "../api/client.js";
import DateRangePicker from "../components/DateRangePicker.jsx";
import { addDays, formatDate, formatNumber, todayIso } from "../format.js";

function Percent({ value, low }) {
  return (
    <span className={low ? "text-danger fw-semibold" : undefined}>
      {formatNumber(value)} %{low && " · pod 50 %"}
    </span>
  );
}

// Pregled, kako polna so bila vozila po dnevih (US-13)
export default function UtilizationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dateFrom = searchParams.get("date_from") ?? addDays(todayIso(), -6);
  const dateTo = searchParams.get("date_to") ?? todayIso();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    getVehicleUtilization(dateFrom, dateTo)
      .then((data) => {
        if (!current) return;
        setError("");
        setReport(data);
      })
      .catch((err) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, [dateFrom, dateTo]);

  function setDates(from, to) {
    const params = new URLSearchParams(searchParams);
    if (from) params.set("date_from", from);
    if (to) params.set("date_to", to);
    setSearchParams(params);
  }

  return (
    <>
      <h1 className="h3">Izkoriščenost vozil</h1>
      <p className="text-muted">
        Samo potrjene ture, ture v dostavi in zaključene ture. Osnutki niso všteti.
      </p>
      <div className="mb-3">
        <DateRangePicker from={dateFrom} to={dateTo} onChange={setDates} />
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {!error && report === null && <p className="text-muted">Nalagam …</p>}
      {!error && report !== null && report.vehicles.length === 0 && (
        <div className="alert alert-secondary">V izbranem obdobju ni tur, ki se štejejo v izkoriščenost.</div>
      )}
      {!error && report !== null && report.vehicles.map((vehicle) => (
        <div className="card table-responsive mb-3" key={vehicle.id}>
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>{vehicle.registration_number}</th>
                <th>Nosilnost</th>
                <th>Paletna mesta</th>
              </tr>
            </thead>
            <tbody>
              {vehicle.days.map((day) => (
                <tr key={day.tour_id}>
                  <td>{formatDate(day.date)}</td>
                  <td><Percent value={day.weight_percent} low={day.weight_low} /></td>
                  <td><Percent value={day.pallets_percent} low={day.pallets_low} /></td>
                </tr>
              ))}
              <tr>
                <td>Povprečje</td>
                <td>{formatNumber(vehicle.average_weight_percent)} %</td>
                <td>{formatNumber(vehicle.average_pallets_percent)} %</td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
