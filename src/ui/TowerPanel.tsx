import { TOWER_STATS, towerRemoveRefundGold, type TowerType } from '../game/constants'
import { Tower } from '../game/entities/Tower'

interface TowerPanelProps {
  selectedTowerType: TowerType | null
  selectedPlacedTower: Tower | null
  gold: number
  onSelectTowerType: (towerType: TowerType) => void
  onRemoveTower: (towerId: string) => void
}

const towerOrder: TowerType[] = ['archer', 'mage', 'cannon']

const towerLabels: Record<TowerType, string> = {
  archer: 'Archer',
  mage: 'Mage',
  cannon: 'Cannon',
}

export const TowerPanel = ({
  selectedTowerType,
  selectedPlacedTower,
  gold,
  onSelectTowerType,
  onRemoveTower,
}: TowerPanelProps) => {
  return (
    <aside className="tower-panel">
      <h2>Towers</h2>
      <p className="tower-help">
        Build: 1 / 2 / 3 — Remove: Del / tower right-click — Refund ½ gold
      </p>
      {towerOrder.map((towerType) => {
        const stats = TOWER_STATS[towerType]
        const active = selectedTowerType === towerType
        const disabled = gold < stats.cost
        return (
          <button
            type="button"
            key={towerType}
            className={`tower-option ${active ? 'active' : ''}`}
            onClick={() => onSelectTowerType(towerType)}
            disabled={disabled}
          >
            <span className="tower-option-top">
              <span className={`tower-preview ${towerType}`} aria-hidden />
              <span className="tower-name">{towerLabels[towerType]}</span>
            </span>
            <span>Cost {stats.cost}</span>
            <span>Dmg {stats.damage}</span>
            <span>Range {stats.rangeTiles}</span>
          </button>
        )
      })}

      {selectedPlacedTower && (
        <div className="tower-detail">
          <h3>Selected Tower</h3>
          <p>Type: {selectedPlacedTower.type}</p>
          <p>Damage: {selectedPlacedTower.damage}</p>
          <p>Range: {selectedPlacedTower.rangeTiles}</p>
          <button type="button" onClick={() => onRemoveTower(selectedPlacedTower.id)}>
            Remove tower (+{towerRemoveRefundGold(selectedPlacedTower.cost)} gold)
          </button>
        </div>
      )}

      <div className="tower-legend">
        <h3>Mechanics</h3>
        <p>Orc: balanced frontline.</p>
        <p>Troll: regenerates over time.</p>
        <p>Goblin: 15% dodge chance.</p>
        <p>Mage shots apply 1s slow.</p>
        <p>Cannon deals splash damage.</p>
      </div>
    </aside>
  )
}
