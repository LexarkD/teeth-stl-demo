import { Vector3, type Mesh } from "@babylonjs/core";

// NOTE: Калибровка: ставит меш в стандартную позу и запекает её в вершины.
export const calibrateMesh = (mesh: Mesh, rotation: Vector3): void => {
  // Вращение меша. Сеттер rotation сохраняет ссылку на переданный объект, поэтому clone()
  mesh.rotation = rotation.clone();
  // Выставляет центр
  moveCenterTo(mesh, new Vector3(0, 0, 0));
  // Запекание меша
  mesh.bakeCurrentTransformIntoVertices();
  // Пересчитывает рамку по новым вершинам (после запекания): центр теперь около (0,0,0), размеры коробки могут измениться из-за поворота.
  mesh.refreshBoundingInfo();
};

// NOTE: Передвигает центр рамки меша в таргет
const moveCenterTo = (mesh: Mesh, target: Vector3): void => {
  // Принудительно пересчитывает мировую матрицу перед калибровкой центра
  mesh.computeWorldMatrix(true);
  const center = mesh.getBoundingInfo().boundingBox.centerWorld;
  // Вектор сдвига = куда − откуда.
  const offset = target.subtract(center);
  mesh.position.addInPlace(offset);
};
