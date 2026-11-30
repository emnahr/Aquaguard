import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { carte } from "../styles";

// lignes : [{ cle, nom, couleur, pointille? }]
function CourbeLive({ titre, unite, donnees, lignes, hauteur = 220 }) {
  return (
    <section className={carte}>
      <h3 className="text-base font-bold">
        {titre} <span className="text-sm font-medium text-doux">({unite})</span>
      </h3>
      <div style={{ height: hauteur }} className="mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={donnees} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="var(--ligne)" vertical={false} />
            <XAxis dataKey="heure" tick={{ fill: "var(--doux)", fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={40} />
            <YAxis tick={{ fill: "var(--doux)", fontSize: 12 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--ligne)", borderRadius: 12, color: "var(--encre)" }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {lignes.map((l) => (
              <Line
                key={l.cle}
                type="monotone"
                dataKey={l.cle}
                name={l.nom}
                stroke={l.couleur}
                strokeWidth={2}
                strokeDasharray={l.pointille ? "5 5" : undefined}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default CourbeLive;
