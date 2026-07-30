import { useSettings } from '../contexts/SettingsContext';
import React, { useState, useRef, useEffect } from 'react';
import { useAutoSave } from '../contexts/AutoSaveContext';
import { Card, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Search, Download, Filter, FileSpreadsheet, CheckCircle2, ArrowLeft, Trash2, Edit, RefreshCw, Save, X, File as FileIcon, FileText, Upload, Plus, Copy, ArrowUp, ArrowDown, ArrowLeft as ArrowLeftIcon, ArrowRight, Settings2, MoreVertical, Type, Hash, DollarSign, Percent, Calendar, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { generateBoqPDF } from '../utils/printBoq';

type ColType = 'text' | 'number' | 'currency' | 'percentage' | 'date';

interface ColDef {
  id: string;
  name: string;
  type: ColType;
  protected: boolean;
  width?: number;
}

const DEFAULT_COLUMNS: ColDef[] = [
  { id: 'id', name: 'N° Article', type: 'text', protected: true },
  { id: 'desc', name: 'Désignation', type: 'text', protected: true },
  { id: 'unit', name: 'Unité', type: 'text', protected: true },
  { id: 'qty', name: 'Qté Marché', type: 'number', protected: true },
  { id: 'price', name: 'Prix U.', type: 'currency', protected: true },
  { id: 'amount', name: 'Montant', type: 'currency', protected: true },
  { id: 'execQty', name: 'Qté Exéc.', type: 'number', protected: true },
  { id: 'execAmt', name: 'Montant Exéc.', type: 'currency', protected: true },
  { id: 'remQty', name: 'Qté Rest.', type: 'number', protected: true },
  { id: 'remAmt', name: 'Montant Rest.', type: 'currency', protected: true },
  { id: 'progress', name: 'Avancement', type: 'percentage', protected: true },
];

export function Boq({ projectId }: { projectId?: number }) {
  const { t } = useSettings();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const { registerAutoSave, markSaved, markSaving, markError } = useAutoSave();
  const [isDirty, setIsDirty] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProjectId, setUploadProjectId] = useState<number | null>(null);

  const [editData, setEditData] = useState<any[]>([]);
  const [columns, setColumns] = useState<ColDef[]>(DEFAULT_COLUMNS);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);
  const [showDownloadMenuFor, setShowDownloadMenuFor] = useState<number | null>(null);

  const [selectedRowIndices, setSelectedRowIndices] = useState<number[]>([]);
  const [selectedColIds, setSelectedColIds] = useState<string[]>([]);
  const [lastSelectedRow, setLastSelectedRow] = useState<number | null>(null);
  const [lastSelectedCol, setLastSelectedCol] = useState<string | null>(null);
  
  const [editingCell, setEditingCell] = useState<{rowIndex: number, colId: string} | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, type: 'row'|'col', index?: number, colId?: string } | null>(null);

  const [showColModal, setShowColModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ type: 'row' | 'col' } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColType, setNewColType] = useState<ColType>('text');

  useEffect(() => {
    loadProjects();
    window.addEventListener('projectsUpdated', loadProjects);
    return () => window.removeEventListener('projectsUpdated', loadProjects);
  }, [projectId]);

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const loadProjects = () => {
    const savedProjects = localStorage.getItem('civiltrack_projects');
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      setProjects(parsed);
      
      const targetId = projectId || new URLSearchParams(window.location.search).get('projectId');
      if (targetId) {
        const found = parsed.find((p: any) => String(p.id) === String(targetId));
        if (found) {
          setSelectedProject(found);
          initData(found);
        }
      }
    }
  };

  const initData = (project: any) => {
    if (project.boqFile && project.boqFile.parsedData) {
      setEditData([...project.boqFile.parsedData]);
      if (project.boqFile.columns) {
        setColumns(project.boqFile.columns);
      } else {
        setColumns(DEFAULT_COLUMNS);
      }
    }
  };

  const boqProjects = projects.filter(p => p.boqFile && p.boqFile.parsedData);

  const parseNum = (val: any) => {
    if (typeof val === 'number') return val;
    const parsed = parseFloat(String(val).replace(/[^0-9.-]+/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadProjectId) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const parsedData = XLSX.utils.sheet_to_json(ws);
          
          if (parsedData.length > 0) {
            const importedData = parsedData.map((row: any, index: number) => {
              const qty = parseNum(row['Qté Marché'] || row['qty']);
              const price = parseNum(row['Prix Unitaire ($)'] || row['Prix Unitaire'] || row['price']);
              const amount = qty * price;
              const execQty = parseNum(row['Qté Exécutée'] || row['execQty'] || 0);
              const execAmt = execQty * price;
              const progress = qty > 0 ? (execQty / qty) * 100 : 0;

              return {
                id: row['N° Article'] || row['id'] || `Imp-${index + 1}`,
                desc: row['Désignation'] || row['desc'] || 'Article Inconnu',
                unit: row['Unité'] || row['unit'] || '-',
                qty: qty,
                price: price,
                amount: amount,
                execQty: execQty,
                execAmt: execAmt,
                progress: progress,
              };
            });

            const totalAmount = importedData.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
            const executedAmount = importedData.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
            const overallProgress = totalAmount > 0 ? (executedAmount / totalAmount) * 100 : 0;

            const updatedProjects = projects.map(p => {
              if (p.id === uploadProjectId) {
                return {
                  ...p,
                  progress: parseFloat(overallProgress.toFixed(1)),
                  boqFile: {
                    ...p.boqFile,
                    name: file.name,
                    parsedData: importedData,
                    columns: DEFAULT_COLUMNS
                  }
                };
              }
              return p;
            });

            try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
    window.dispatchEvent(new Event('projectsUpdated'));
            setProjects(updatedProjects);
            if (selectedProject && selectedProject.id === uploadProjectId) {
              const found = updatedProjects.find(p => p.id === uploadProjectId);
              setSelectedProject(found);
              initData(found);
            }
            setToastMessage("Fichier Excel importé avec succès.");
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
          }
        } catch (error) {
          console.error("Error parsing Excel file", error);
          alert("Erreur lors de l'importation du fichier. Veuillez vérifier le format.");
        }
      };
      reader.readAsBinaryString(file);
    }
    setUploadProjectId(null);
  };

  const confirmDeleteBoq = () => {
    if (projectToDelete) {
      const updatedProjects = projects.map(p => {
        if (p.id === projectToDelete) {
          return {
            ...p,
            boqFile: null
          };
        }
        return p;
      });
      try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
    window.dispatchEvent(new Event('projectsUpdated'));
      setProjects(updatedProjects);
      setProjectToDelete(null);
      
      setToastMessage("Le Bordereau des Prix a été supprimé.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  useEffect(() => {
    registerAutoSave(isDirty, () => {
      setIsDirty(false);
      saveDataToStorage(editData, columns, true);
    });
  }, [isDirty, editData, columns]);

  const triggerImport = (projectId: number) => {
    setUploadProjectId(projectId);
    fileInputRef.current?.click();
  };

  const handleEditClick = (project: any) => {
    setSelectedProject(project);
    initData(project);
    setSelectedRowIndices([]);
    setSelectedColIds([]);
  };

  const handleCellChange = (index: number, field: string, value: any) => {
    setIsDirty(true);
    const newData = [...editData];
    const row = { ...newData[index] };
    
    row[field] = value;

    if (field === 'qty' || field === 'price' || field === 'execQty') {
      const qty = parseNum(field === 'qty' ? value : row.qty);
      const price = parseNum(field === 'price' ? value : row.price);
      const execQty = parseNum(field === 'execQty' ? value : row.execQty);
      row.amount = qty * price;
      row.execAmt = execQty * price;
      if (qty > 0) {
        row.progress = (execQty / qty) * 100;
      } else {
        row.progress = 0;
      }
    }

    newData[index] = row;
    setEditData(newData);
  };

  const saveDataToStorage = (dataToSave: any[], colsToSave: ColDef[], silent = false) => {
    try {
      const totalAmount = dataToSave.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
      const executedAmount = dataToSave.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
      const overallProgress = totalAmount > 0 ? (executedAmount / totalAmount) * 100 : 0;

      const updatedProjects = projects.map(p => {
        if (p.id === selectedProject.id) {
          
          // --- PLANNING SYNCHRONIZATION ---
          let currentTasks = p.planningTasks || [];
          const boqData = dataToSave || [];
          let hasChanges = false;
          
          // 1. Remove deleted BOQ tasks
          const boqIds = boqData.map((b: any) => b.id);
          const initialLen = currentTasks.length;
          currentTasks = currentTasks.filter((t: any) => {
            if (t.boqId && !boqIds.includes(t.boqId)) {
              return false;
            }
            return true;
          });
          if (currentTasks.length !== initialLen) hasChanges = true;

          // 2. Add or Update BOQ tasks
          boqData.forEach((boqItem: any) => {
            const qty = parseNum(boqItem.qty);
            const execQty = parseNum(boqItem.execQty);
            const progress = qty > 0 ? (execQty / qty) * 100 : 0;
            const taskName = boqItem.desc || boqItem.name || boqItem.id || 'Tâche BOQ';
            
            const existingTask = currentTasks.find((t: any) => t.boqId === boqItem.id);
            if (!existingTask) {
              let startDate = p.rawStartDate;
              if (!startDate || isNaN(new Date(startDate).getTime())) {
                startDate = new Date().toISOString().split('T')[0];
              }
              const endDate = new Date(new Date(startDate).getTime() + 7*24*60*60*1000).toISOString().split('T')[0];
              
              currentTasks.push({
                id: 'task_' + boqItem.id,
                boqId: boqItem.id,
                name: taskName,
                description: '',
                startDate: startDate,
                endDate: endDate,
                duration: 7,
                status: progress >= 100 ? 'Terminé' : (progress > 0 ? 'En cours' : 'Planifié'),
                progress: progress,
                contractQuantity: qty,
                executedQuantity: execQty,
                remarks: '',
                responsible: '',
                priority: 'Moyenne'
              });
              hasChanges = true;
            } else {
              if (existingTask.name !== taskName || existingTask.progress !== progress || existingTask.contractQuantity !== qty || existingTask.executedQuantity !== execQty) {
                existingTask.name = taskName;
                existingTask.progress = progress;
                existingTask.contractQuantity = qty;
                existingTask.executedQuantity = execQty;
                existingTask.status = progress >= 100 ? 'Terminé' : (progress > 0 && existingTask.status !== 'En retard' ? 'En cours' : existingTask.status);
                hasChanges = true;
              }
            }
          });
          // --- END PLANNING SYNCHRONIZATION ---

          return {
            ...p,
            progress: parseFloat(overallProgress.toFixed(1)),
            boqFile: {
              ...p.boqFile,
              parsedData: dataToSave,
              columns: colsToSave
            },
            planningTasks: currentTasks,
            
          };
        }
        return p;
      });
      try { localStorage.setItem('civiltrack_projects', JSON.stringify(updatedProjects)); } catch(e) { console.error('Save failed:', e); alert('Erreur lors de la sauvegarde. Veuillez vérifier la taille des données.'); return; }
      window.dispatchEvent(new Event('projectsUpdated'));
      setProjects(updatedProjects);
      setSelectedProject(updatedProjects.find(p => p.id === selectedProject.id));
      
      if (!silent) {
        setToastMessage("Le Bordereau des Prix a été modifié avec succès.");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (err) {
      console.error(err);
      if (!silent) {
        setToastMessage("Échec de l'enregistrement. Veuillez réessayer.");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    }
  };

  const saveBoqData = () => {
    setIsDirty(false);
    saveDataToStorage(editData, columns, false);
    markSaved();
  };

  const generateNextId = () => {
    let nextId = "1";
    if (editData.length > 0) {
      const lastId = editData[editData.length - 1].id;
      const match = String(lastId).match(/(d+)$/);
      if (match) {
        const num = parseInt(match[1]);
        nextId = String(lastId).replace(/d+$/, String(num + 1));
      } else {
        nextId = String(lastId) + "-1";
      }
    }
    return nextId;
  };

  const createEmptyRow = (id: string) => {
    const newRow: any = {
      id: id,
      desc: "",
      unit: "U",
      qty: 0,
      price: 0,
      amount: 0,
      execQty: 0,
      execAmt: 0,
      progress: 0,
    };
    columns.forEach(c => {
      if (!newRow[c.id] && !c.protected) {
        newRow[c.id] = c.type === 'number' || c.type === 'currency' ? 0 : '';
      }
    });
    return newRow;
  };

  const handleAddRow = () => {
    let insertIndex = editData.length;
    if (selectedRowIndices.length > 0) {
      insertIndex = Math.min(...selectedRowIndices);
    }
    
    const newData = [...editData];
    const newRow = createEmptyRow(generateNextId());
    newData.splice(insertIndex, 0, newRow);
    
    setEditData(newData);
    setSelectedRowIndices([insertIndex]);
    setLastSelectedRow(insertIndex);
    saveDataToStorage(newData, columns, true);
  };

  const handleInsertRow = (index: number, position: 'above' | 'below') => {
    const newData = [...editData];
    const newRow = createEmptyRow(generateNextId());
    const insertIndex = position === 'above' ? index : index + 1;
    newData.splice(insertIndex, 0, newRow);
    setEditData(newData);
    setSelectedRowIndices([insertIndex]);
    setLastSelectedRow(insertIndex);
  };

    const handleDuplicateSelectedRows = () => {
    if (selectedRowIndices.length === 0) return;
    const newData = [...editData];
    const sortedIndices = [...selectedRowIndices].sort((a,b)=>b-a);
    sortedIndices.forEach(idx => {
      const duplicated = { ...newData[idx], id: newData[idx].id + '-bis' };
      newData.splice(idx + 1, 0, duplicated);
    });
    setEditData(newData);
    setSelectedRowIndices([]);
  };

  const handleMoveRow = (index: number, direction: -1 | 1) => {
    if ((direction === -1 && index === 0) || (direction === 1 && index === editData.length - 1)) return;
    const newData = [...editData];
    const temp = newData[index];
    newData[index] = newData[index + direction];
    newData[index + direction] = temp;
    setEditData(newData);
    setSelectedRowIndices([index + direction]);
    setLastSelectedRow(index + direction);
  };

  // Columns
  const handleAddColumn = () => {
    if (!newColName) return;
    const colId = 'col_' + Date.now();
    const newCol: ColDef = {
      id: colId,
      name: newColName,
      type: newColType,
      protected: false,
    };
    
    let insertIndex = columns.length;
    if (selectedColIds.length > 0) {
      const selectedIndex = columns.findIndex(c => c.id === selectedColIds[0]);
      if (selectedIndex !== -1) {
        insertIndex = selectedIndex;
      }
    }
    
    const newColumns = [...columns];
    newColumns.splice(insertIndex, 0, newCol);
    setColumns(newColumns);
    
    const newData = editData.map(row => ({
      ...row,
      [colId]: newColType === 'number' || newColType === 'currency' ? 0 : ''
    }));
    setEditData(newData);
    setShowColModal(false);
    setNewColName('');
    saveDataToStorage(newData, newColumns, true);
  };

    
  
  const handleDelete = (e?: React.MouseEvent | KeyboardEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      // e.preventDefault();
    }
    
    if (selectedRowIndices.length > 0) {
      setDeleteConfirmation({ type: 'row' });
      return;
    }
    
    if (selectedColIds.length > 0) {
      setDeleteConfirmation({ type: 'col' });
      return;
    }
  };

  const confirmDelete = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    
    if (isDeleting) return;
    
    try {
      setIsDeleting(true);

      let newData = [...editData];
      let newColumns = [...columns];
      
      // Determine what to delete from either the deleteConfirmation state OR the selection state
      // This is a safety fallback in case deleteConfirmation is somehow null but we still triggered this
      const deleteType = deleteConfirmation?.type || (selectedRowIndices.length > 0 ? 'row' : (selectedColIds.length > 0 ? 'col' : null));

      if (deleteType === 'row') {
        newData = editData.filter((_, i) => !selectedRowIndices.includes(i));
        setEditData(newData);
        setSelectedRowIndices([]);
        setLastSelectedRow(null);
      } else if (deleteType === 'col') {
        const deletedCols = columns.filter(c => selectedColIds.includes(c.id));
        newColumns = columns.filter(c => !selectedColIds.includes(c.id));
        newData = newData.map(row => {
          const newRow = { ...row };
          selectedColIds.forEach(colId => {
            const col = deletedCols.find(c => c.id === colId);
            if (col) {
              delete newRow[colId];
            }
          });
          return newRow;
        });
        setColumns(newColumns);
        setEditData(newData);
        setSelectedColIds([]);
        setLastSelectedCol(null);
      }

      saveDataToStorage(newData, newColumns, true);

      setToastMessage(deleteType === 'row' ? 'Ligne(s) supprimée(s) avec succès.' : 'La colonne a été supprimée avec succès.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
    } catch (err) {
      console.error("Error in confirmDelete:", err);
      alert("Erreur lors de la suppression.");
    } finally {
      setIsDeleting(false);
      setDeleteConfirmation(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete') {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'SELECT') {
          return;
        }
        handleDelete();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedRowIndices, selectedColIds, editData, columns]);


  const handleRenameColumn = (colId: string) => {
    const col = columns.find(c => c.id === colId);
    if (col?.protected) {
      alert("Cette colonne est une colonne système protégée et ne peut pas être renommée.");
      return;
    }
    const newName = prompt("Nouveau nom de la colonne :", col?.name);
    if (newName) {
      setColumns(columns.map(c => c.id === colId ? { ...c, name: newName } : c));
    }
  };

  const handleMoveColumn = (colId: string, direction: -1 | 1) => {
    const idx = columns.findIndex(c => c.id === colId);
    if ((direction === -1 && idx === 0) || (direction === 1 && idx === columns.length - 1)) return;
    const newCols = [...columns];
    const temp = newCols[idx];
    newCols[idx] = newCols[idx + direction];
    newCols[idx + direction] = temp;
    setColumns(newCols);
  };

  const exportToExcel = (project: any) => {
    const data = project.boqFile.parsedData;
    const totalAmount = data.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
    const executedAmount = data.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
    const overallProgress = totalAmount > 0 ? (executedAmount / totalAmount) * 100 : 0;
    const currencyStr = project.currency === 'USD' ? '$' : project.currency === 'EUR' ? '€' : 'MAD';

    const headerRows = [
      { 'N° Article': `Projet : ${project.name}` },
      { 'N° Article': `Marché N° : ${project.contractNumber || 'N/A'}` },
      { 'N° Article': `Montant du marché : ${totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyStr}` },
      { 'N° Article': `Délai d'exécution : ${project.duration ? `${project.duration} jours` : 'N/A'}` },
      {},
    ];

    const dataRows = data.map((row: any) => {
      const exportRow: any = {};
      columns.forEach(col => {
        if (col.id === 'remQty') {
          exportRow[col.name] = parseNum(row.qty) - parseNum(row.execQty);
        } else if (col.id === 'remAmt') {
          exportRow[col.name] = parseNum(row.amount) - parseNum(row.execAmt);
        } else if (col.id === 'progress') {
          exportRow[col.name] = typeof row.progress === 'number' ? `${row.progress.toFixed(2)} %` : row.progress;
        } else {
          exportRow[col.name] = row[col.id];
        }
      });
      return exportRow;
    });

    const rows = [...headerRows, ...dataRows];
    
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BPU");
    XLSX.writeFile(wb, `BPU_${project.name}.xlsx`);
    setShowDownloadMenuFor(null);
  };

  const exportToPdf = (project: any) => {
    const doc = new jsPDF('landscape');
    const data = project.boqFile.parsedData;
    
    const totalAmount = data.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
    const currencyStr = project.currency === 'USD' ? '$' : project.currency === 'EUR' ? '€' : 'MAD';

    doc.setFontSize(16);
    doc.text(`Bordereau des Prix - ${project.name}`, 14, 15);
    
    doc.setFontSize(11);
    doc.text(`Marché N° : ${project.contractNumber || 'N/A'}`, 14, 25);
    doc.text(`Montant du marché : ${totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencyStr}`, 14, 32);

    autoTable(doc, {
      startY: 45,
      head: [columns.map(c => c.name)],
      body: data.map((row: any) => columns.map(col => {
        if (col.id === 'remQty') return (parseNum(row.qty) - parseNum(row.execQty)).toLocaleString('fr-FR');
        if (col.id === 'remAmt') return (parseNum(row.amount) - parseNum(row.execAmt)).toLocaleString('fr-FR', {minimumFractionDigits: 2});
        if (col.id === 'progress') return `${parseNum(row.progress).toFixed(2)} %`;
        if (col.type === 'currency' || col.type === 'number') return parseNum(row[col.id]).toLocaleString('fr-FR');
        return row[col.id] || '';
      })),
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.save(`BPU_${project.name}.pdf`);
    setShowDownloadMenuFor(null);
  };

  const handleRowClick = (e: React.MouseEvent, index: number) => {
    setSelectedColIds([]);
    setLastSelectedCol(null);
    if (e.shiftKey && lastSelectedRow !== null) {
      const start = Math.min(index, lastSelectedRow);
      const end = Math.max(index, lastSelectedRow);
      const newSelection = [];
      for (let i = start; i <= end; i++) newSelection.push(i);
      setSelectedRowIndices(Array.from(new Set([...selectedRowIndices, ...newSelection])));
    } else if (e.ctrlKey || e.metaKey) {
      if (selectedRowIndices.includes(index)) {
        setSelectedRowIndices(selectedRowIndices.filter(i => i !== index));
      } else {
        setSelectedRowIndices([...selectedRowIndices, index]);
      }
    } else {
      setSelectedRowIndices([index]);
    }
    setLastSelectedRow(index);
  };

  const handleColClick = (e: React.MouseEvent, colId: string) => {
    setSelectedRowIndices([]);
    setLastSelectedRow(null);
    const idx = columns.findIndex(c => c.id === colId);
    const lastIdx = lastSelectedCol ? columns.findIndex(c => c.id === lastSelectedCol) : -1;

    if (e.shiftKey && lastIdx !== -1) {
      const start = Math.min(idx, lastIdx);
      const end = Math.max(idx, lastIdx);
      const newSelection = [];
      for (let i = start; i <= end; i++) newSelection.push(columns[i].id);
      setSelectedColIds(Array.from(new Set([...selectedColIds, ...newSelection])));
    } else if (e.ctrlKey || e.metaKey) {
      if (selectedColIds.includes(colId)) {
        setSelectedColIds(selectedColIds.filter(id => id !== colId));
      } else {
        setSelectedColIds([...selectedColIds, colId]);
      }
    } else {
      setSelectedColIds([colId]);
    }
    setLastSelectedCol(colId);
  };


  if (selectedProject) {
    if (!selectedProject.boqFile || !selectedProject.boqFile.parsedData) {
      return (
        <div className="space-y-6 relative h-full flex flex-col items-center justify-center theme-card p-8">
          {showToast && (
            <div className="fixed top-4 right-4 z-50 bg-white dark:bg-dark-surface border border-green-200 dark:border-green-800 shadow-lg rounded-lg p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <p className="text-sm font-medium text-slate-800 dark:text-dark-text-secondary">{toastMessage}</p>
            </div>
          )}
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImport}
            onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
          />
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text-primary mb-2">Aucun Bordereau des Prix</h3>
          <p className="text-slate-500 dark:text-dark-text-disabled max-w-md mx-auto text-center mb-6">
            Ce projet ne possède pas encore de Bordereau des Prix. Importez un fichier Excel pour commencer.
          </p>
          <button 
            onClick={() => triggerImport(selectedProject.id)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2"
          >
            <Upload className="w-5 h-5" />
            Importer un BPU (.xlsx)
          </button>
        </div>
      );
    }

    const data = editData;
    const filteredData = data.filter((row: any) => 
      String(row.desc).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(row.id).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const currencyStr = selectedProject.currency === 'USD' ? '$' : selectedProject.currency === 'EUR' ? '€' : 'MAD';

    const sumContractAmount = editData.reduce((sum, item) => sum + parseNum(item.amount), 0);
    const sumExecutedAmount = editData.reduce((sum, item) => sum + parseNum(item.execAmt), 0);
    const sumRemainingAmount = sumContractAmount - sumExecutedAmount;
    
    const sumContractQty = editData.reduce((sum, item) => sum + parseNum(item.qty), 0);
    const sumExecutedQty = editData.reduce((sum, item) => sum + parseNum(item.execQty), 0);
    
    const overallPhysicalProgress = sumContractQty > 0 ? (sumExecutedQty / sumContractQty) * 100 : 0;
    const overallFinancialProgress = sumContractAmount > 0 ? (sumExecutedAmount / sumContractAmount) * 100 : 0;

    return (
      <div className="space-y-4 h-full flex flex-col relative">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-center gap-4">
            {!projectId && (
              <button 
                onClick={() => setSelectedProject(null)}
                className="p-2 bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border text-slate-600 dark:text-dark-text-disabled rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{selectedProject.name}</h1>
              <p className="text-slate-500 dark:text-dark-text-disabled">Marché N° : {selectedProject.contractNumber || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 shrink-0">
          <Card className="bg-white dark:bg-dark-card  border-slate-200 dark:border-dark-border">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Montant Total du Marché</p>
              <p className="text-lg font-bold text-slate-900 dark:text-dark-text-primary">{sumContractAmount.toLocaleString('fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2})} {currencyStr}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-dark-card  border-slate-200 dark:border-dark-border">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Montant Total Exécuté</p>
              <p className="text-lg font-bold text-green-600 dark:text-green-400">{sumExecutedAmount.toLocaleString('fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2})} {currencyStr}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-dark-card  border-slate-200 dark:border-dark-border">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Montant Restant</p>
              <p className="text-lg font-bold text-amber-600 dark:text-amber-500">{sumRemainingAmount.toLocaleString('fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2})} {currencyStr}</p>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-dark-card  border-slate-200 dark:border-dark-border">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Avancement Physique</p>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold text-blue-600 dark:text-blue-500">{overallPhysicalProgress.toFixed(2)} %</p>
                <Progress value={overallPhysicalProgress} className="h-1.5 flex-1" indicatorClassName={overallPhysicalProgress>=100?'bg-green-50 dark:bg-green-900/200':'bg-blue-600'} />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white dark:bg-dark-card  border-slate-200 dark:border-dark-border">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 dark:text-dark-text-disabled font-medium uppercase tracking-wider mb-1">Avancement Financier</p>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{overallFinancialProgress.toFixed(2)} %</p>
                <Progress value={overallFinancialProgress} className="h-1.5 flex-1" indicatorClassName={overallFinancialProgress>=100?'bg-green-50 dark:bg-green-900/200':'bg-indigo-600'} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Spreadsheet Toolbar */}
        <div className="bg-white dark:bg-dark-card border-[1.5px] border-slate-200 dark:border-dark-border rounded-xl p-2  flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center bg-slate-50 dark:bg-dark-bg rounded-lg p-1 border-[1.5px] border-slate-200 dark:border-dark-border">
            <button onClick={handleAddRow} className="px-2 py-1.5 hover:bg-white dark:bg-dark-card hover: rounded text-slate-700 dark:text-dark-text-secondary transition-all flex items-center gap-1.5 text-sm" title="Ajouter une ligne"><Plus className="w-4 h-4" /> Ajouter ligne</button>
            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
            <button onClick={handleDelete} disabled={selectedRowIndices.length === 0 && selectedColIds.length === 0} className="px-2 py-1.5 hover:bg-white dark:bg-dark-card hover: rounded text-red-600 dark:text-red-500 disabled:opacity-50 transition-all flex items-center gap-1.5 text-sm" title="Supprimer"><Trash2 className="w-4 h-4" /> Supprimer {(selectedRowIndices.length > 0 || selectedColIds.length > 0) ? `(${selectedRowIndices.length || selectedColIds.length})` : ""}</button>
            <button onClick={handleDuplicateSelectedRows} disabled={selectedRowIndices.length === 0} className="px-2 py-1.5 hover:bg-white dark:bg-dark-card hover: rounded text-slate-700 dark:text-dark-text-secondary disabled:opacity-50 transition-all flex items-center gap-1.5 text-sm" title="Dupliquer la ligne"><Copy className="w-4 h-4" /> Dupliquer</button>
          </div>

          <div className="w-px h-6 bg-slate-200 dark:bg-dark-border mx-1"></div>

          <div className="flex items-center bg-slate-50 dark:bg-dark-bg rounded-lg p-1 border-[1.5px] border-slate-200 dark:border-dark-border">
            <button onClick={() => setShowColModal(true)} className="px-2 py-1.5 hover:bg-white dark:bg-dark-card hover: rounded text-slate-700 dark:text-dark-text-secondary transition-all flex items-center gap-1.5 text-sm" title="Ajouter une colonne"><Plus className="w-4 h-4" /> Ajouter col</button>
            
          </div>

          <div className="flex-1"></div>

          <div className="relative w-48">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-text-placeholder" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-slate-50 dark:bg-dark-bg border-[1.5px] border-slate-200 dark:border-dark-border rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <button 
            onClick={() => generateBoqPDF(selectedProject, editData, columns, 'print')}
            className="bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ml-2"
            title="Imprimer BOQ"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Imprimer</span>
          </button>
          <button 
            onClick={() => generateBoqPDF(selectedProject, editData, columns, 'download')}
            className="bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ml-2"
            title="Exporter en PDF"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </button>
          <button 
            onClick={saveBoqData}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ml-2"
          >
            <Save className="w-4 h-4" />
            Enregistrer
          </button>
        </div>

        <Card className="flex-1 overflow-hidden flex flex-col  border-[1.5px] border-slate-200 dark:border-dark-border">
          <div className="overflow-auto flex-1 select-none relative">
            <table className="w-full text-sm text-left whitespace-nowrap border-collapse">
              <thead className="text-xs text-slate-600 dark:text-dark-text-disabled bg-slate-100 dark:bg-dark-surface sticky top-0 z-10  border-b border-slate-300 dark:border-dark-border">
                <tr>
                  <th className="w-10 px-2 py-2 border-r border-slate-300 dark:border-dark-border text-center text-slate-400 dark:text-dark-text-placeholder">#</th>
                  {columns.map(col => (
                    <th 
                      key={col.id} 
                      onClick={(e) => handleColClick(e, col.id)}
                      onContextMenu={(e) => { e.preventDefault(); setContextMenu({x: e.clientX, y: e.clientY, type: 'col', colId: col.id}); if(!selectedColIds.includes(col.id)) setSelectedColIds([col.id]); }}
                      className={`px-4 py-2 border-r border-slate-300 dark:border-dark-border font-semibold cursor-pointer transition-colors ${selectedColIds.includes(col.id) ? 'bg-blue-100/50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400' : 'hover:bg-slate-200/50 dark:hover:bg-dark-surface/50'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {col.type === 'currency' && <DollarSign className="w-3 h-3 text-slate-400 dark:text-dark-text-placeholder" />}
                          {col.type === 'percentage' && <Percent className="w-3 h-3 text-slate-400 dark:text-dark-text-placeholder" />}
                          {col.type === 'number' && <Hash className="w-3 h-3 text-slate-400 dark:text-dark-text-placeholder" />}
                          {col.name}
                          {col.protected && <span className="ml-1 w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" title="Colonne système" />}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-border bg-white dark:bg-dark-surface">
                {filteredData.map((row: any, i: number) => {
                  const actualIndex = data.findIndex((d: any) => d === row);
                  const isSelected = selectedRowIndices.includes(actualIndex);
                  return (
                    <tr 
                      key={i} 
                      className={`transition-colors ${isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50'}`}
                    >
                      <td 
                        onClick={(e) => handleRowClick(e, actualIndex)}
                        onContextMenu={(e) => { e.preventDefault(); setContextMenu({x: e.clientX, y: e.clientY, type: 'row', index: actualIndex}); if(!selectedRowIndices.includes(actualIndex)) setSelectedRowIndices([actualIndex]); }}
                        className={`w-10 px-2 py-1.5 border-r border-slate-200 dark:border-dark-border text-center text-xs text-slate-400 dark:text-dark-text-placeholder select-none cursor-pointer ${isSelected ? 'bg-blue-200/50 text-blue-700 dark:text-blue-400 font-bold' : 'bg-slate-50 dark:bg-dark-bg hover:bg-slate-200/50 dark:hover:bg-dark-surface/50'}`}
                      >
                        {i + 1}
                      </td>
                      {columns.map(col => {
                        const isEditing = editingCell?.rowIndex === actualIndex && editingCell?.colId === col.id;
                        let val = row[col.id];
                        let content;

                        if (col.id === 'remQty') val = parseNum(row.qty) - parseNum(row.execQty);
                        if (col.id === 'remAmt') val = parseNum(row.amount) - parseNum(row.execAmt);

                        if (isEditing && !['amount', 'execAmt', 'remQty', 'remAmt', 'progress'].includes(col.id)) {
                          content = (
                            <input
                              autoFocus
                              type={col.type === 'number' || col.type === 'currency' || col.type === 'percentage' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                              className="w-full px-2 py-1 outline-none ring-2 ring-blue-500 rounded-sm bg-white dark:bg-dark-input text-slate-900 dark:text-dark-text-primary"
                              value={val !== undefined ? val : ''}
                              onChange={(e) => handleCellChange(actualIndex, col.id, e.target.value)}
                              onBlur={() => setEditingCell(null)}
                              onKeyDown={(e) => e.key === 'Enter' && setEditingCell(null)}
                            />
                          );
                        } else {
                          let displayVal = val;
                          if (col.type === 'currency') displayVal = typeof val === 'number' ? val.toLocaleString('fr-FR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : val;
                          else if (col.type === 'number') displayVal = typeof val === 'number' ? val.toLocaleString('fr-FR', {maximumFractionDigits: 2}) : val;
                          
                          if (col.id === 'progress') {
                            content = (
                              <div className="flex items-center gap-2">
                                <span className={`w-10 text-right text-xs ${parseNum(val) >= 100 ? 'text-green-600 dark:text-green-400 font-bold' : 'text-slate-500 dark:text-dark-text-disabled'}`}>
                                  {(typeof val === 'number' ? val : parseNum(val)).toFixed(2)} %
                                </span>
                                <Progress value={parseNum(val)} className="h-1.5 flex-1 w-16" indicatorClassName={parseNum(val) >= 100 ? 'bg-green-50 dark:bg-green-900/200' : 'bg-blue-50 dark:bg-blue-900/300'} />
                              </div>
                            );
                          } else {
                            content = <div className={`truncate ${['number','currency','percentage'].includes(col.type) ? 'text-right' : ''}`}>{displayVal}</div>;
                          }
                        }

                        let bgClass = '';
                        if (col.id === 'qty' || col.id === 'price' || col.id === 'amount') bgClass = 'bg-blue-50/10';
                        if (col.id === 'execQty' || col.id === 'execAmt') bgClass = 'bg-green-50/10';
                        if (col.id === 'remQty' || col.id === 'remAmt') bgClass = 'bg-amber-50/10';

                        return (
                          <td 
                            key={col.id} 
                            onDoubleClick={() => setEditingCell({rowIndex: actualIndex, colId: col.id})}
                            className={`px-4 py-1.5 border-r border-slate-200 dark:border-dark-border cursor-cell ${bgClass} ${selectedColIds.includes(col.id) ? 'bg-blue-50/40' : ''}`}
                          >
                            {content}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Custom Context Menu */}
        {contextMenu && (
          <div 
            className="fixed z-50 bg-white dark:bg-dark-dialog shadow-xl border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg py-1 w-48 text-sm"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            {contextMenu.type === 'row' && (
              <>
                <button onClick={() => { handleAddRow(); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><Plus className="w-4 h-4"/> Ajouter une ligne</button>
                <button onClick={() => { handleInsertRow(contextMenu.index!, 'above'); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><ArrowUp className="w-4 h-4"/> Insérer au-dessus</button>
                <button onClick={() => { handleInsertRow(contextMenu.index!, 'below'); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><ArrowDown className="w-4 h-4"/> Insérer en-dessous</button>
                <button onClick={() => { handleDuplicateSelectedRows(); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><Copy className="w-4 h-4"/> Dupliquer</button>
                <div className="h-px bg-slate-200 dark:bg-dark-border my-1"></div>
                <button onClick={() => { handleDelete(); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface text-red-600 dark:text-red-500 flex items-center gap-2"><Trash2 className="w-4 h-4"/> Supprimer</button>
              </>
            )}
            {contextMenu.type === 'col' && (
              <>
                <button onClick={() => { setShowColModal(true); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><Plus className="w-4 h-4"/> Ajouter une colonne</button>
                <button onClick={() => { handleMoveColumn(contextMenu.colId!, -1); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><ArrowLeftIcon className="w-4 h-4"/> Déplacer à gauche</button>
                <button onClick={() => { handleMoveColumn(contextMenu.colId!, 1); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2"><ArrowRight className="w-4 h-4"/> Déplacer à droite</button>
                <button disabled={columns.find(c=>c.id===contextMenu.colId)?.protected} onClick={() => { handleRenameColumn(contextMenu.colId!); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface flex items-center gap-2 disabled:opacity-50"><Edit className="w-4 h-4"/> Renommer</button>
                <div className="h-px bg-slate-200 dark:bg-dark-border my-1"></div>
                <button onClick={() => { handleDelete(); setContextMenu(null); }} className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface text-red-600 dark:text-red-500 flex items-center gap-2"><Trash2 className="w-4 h-4"/> Supprimer</button>
              </>
            )}
          </div>
        )}

        
        
        {/* Delete Confirmation Modal */}
        {deleteConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in">
            <Card className="w-full max-w-sm bg-white dark:bg-dark-dialog shadow-xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">
                    {deleteConfirmation.type === 'row' ? 'Supprimer la/les ligne(s)' : 'Supprimer la colonne'}
                  </h2>
                  <button onClick={() => !isDeleting && setDeleteConfirmation(null)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary"><X className="w-5 h-5"/></button>
                </div>
                <p className="text-slate-600 dark:text-dark-text-disabled">
                  {deleteConfirmation.type === 'row' 
                    ? 'Êtes-vous sûr de vouloir supprimer la/les ligne(s) sélectionnée(s) ?' 
                    : 'Êtes-vous sûr de vouloir supprimer cette colonne ?'}
                </p>
                <div className="flex justify-end gap-3 pt-4">
                  <button disabled={isDeleting} onClick={() => setDeleteConfirmation(null)} className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border rounded-lg text-sm font-medium disabled:opacity-50">Annuler</button>
                  <button disabled={isDeleting} onClick={confirmDelete} className="px-4 py-2 text-white dark:text-dark-text-primary bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50">
                    {isDeleting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    Supprimer
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
{/* Add Column Modal */}
        {showColModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-sm bg-white dark:bg-dark-dialog shadow-xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary">Ajouter une colonne</h2>
                  <button onClick={() => setShowColModal(false)} className="text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary"><X className="w-5 h-5"/></button>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Nom de la colonne</label>
                  <input type="text" value={newColName} onChange={e=>setNewColName(e.target.value)} className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: Commentaire" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-dark-text-secondary mb-1">Type de données</label>
                  <select value={newColType} onChange={e=>setNewColType(e.target.value as ColType)} className="w-full px-3 py-2 border-[1.5px] border-slate-200 dark:border-dark-border rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="text">Texte</option>
                    <option value="number">Nombre</option>
                    <option value="currency">Monétaire</option>
                    <option value="percentage">Pourcentage</option>
                    <option value="date">Date</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button onClick={() => setShowColModal(false)} className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border rounded-lg text-sm font-medium">Annuler</button>
                  <button onClick={handleAddColumn} disabled={!newColName} className="px-4 py-2 text-white dark:text-dark-text-primary bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg text-sm font-medium">Ajouter</button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // Fallback views (list of BOQs, etc.)
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-dark-text-primary tracking-tight">{t('nav.boq')}</h1>
          <p className="text-slate-500 dark:text-dark-text-disabled">Gérez les quantités et prix de vos projets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {boqProjects.map(project => {
          const data = project.boqFile.parsedData;
          const totalAmount = data.reduce((sum: number, item: any) => sum + parseNum(item.amount), 0);
          const executedAmount = data.reduce((sum: number, item: any) => sum + parseNum(item.execAmt), 0);
          const overallProgress = totalAmount > 0 ? (executedAmount / totalAmount) * 100 : 0;
          const currencyStr = project.currency === 'USD' ? '$' : project.currency === 'EUR' ? '€' : 'MAD';

          return (
            <Card key={project.id} className="hover: transition-all border-slate-200 dark:border-dark-border group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-500">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-dark-text-primary line-clamp-1">{project.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled">Marché: {project.contractNumber || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <button 
                      onClick={() => setShowDownloadMenuFor(showDownloadMenuFor === project.id ? null : project.id)}
                      className="p-1.5 text-slate-400 dark:text-dark-text-placeholder hover:text-slate-600 dark:text-slate-400 dark:hover:text-dark-text-secondary hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-dark-surface rounded-md transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    {showDownloadMenuFor === project.id && (
                      <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border shadow-lg rounded-lg py-1 z-50">
                        <button onClick={() => exportToExcel(project)} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-green-600 dark:text-green-400" />
                          Exporter en Excel
                        </button>
                        <button onClick={() => exportToPdf(project)} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-dark-text-secondary hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 flex items-center gap-2">
                          <FileIcon className="w-4 h-4 text-red-500" />
                          Exporter en PDF
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled mb-1">Montant Total</p>
                      <p className="font-bold text-slate-900 dark:text-dark-text-primary">{totalAmount.toLocaleString('fr-FR', {maximumFractionDigits: 0})} {currencyStr}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 dark:text-dark-text-disabled mb-1">Exécuté</p>
                      <p className="font-bold text-green-600 dark:text-green-400">{executedAmount.toLocaleString('fr-FR', {maximumFractionDigits: 0})} {currencyStr}</p>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-dark-text-secondary">Avancement global</span>
                      <span className="font-bold text-blue-600 dark:text-blue-500">{overallProgress.toFixed(2)} %</span>
                    </div>
                    <Progress value={overallProgress} className="h-2" indicatorClassName={overallProgress >= 100 ? 'bg-green-50 dark:bg-green-900/200' : 'bg-blue-600'} />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleEditClick(project)}
                    className="flex-1 bg-white dark:bg-dark-surface border-[1.5px] border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:bg-slate-900/20 dark:hover:bg-dark-surface/50 text-slate-700 dark:text-dark-text-secondary py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Ouvrir
                  </button>
                  <button 
                    onClick={() => setProjectToDelete(project.id)}
                    className="px-3 py-2 bg-white dark:bg-dark-surface border border-red-100 dark:border-red-800/50 hover:bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-500 rounded-lg transition-colors"
                    title="Supprimer le BPU"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {boqProjects.length === 0 && (
          <div className="col-span-full bg-white dark:bg-dark-surface rounded-xl border border-dashed border-slate-300 dark:border-dark-border p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 dark:bg-dark-bg text-slate-400 dark:text-dark-text-placeholder rounded-full flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-dark-text-primary mb-2">Aucun Bordereau des Prix</h3>
            <p className="text-slate-500 dark:text-dark-text-disabled max-w-md mx-auto">
              Sélectionnez un projet dans la page Projets pour y importer un fichier BPU (Bordereau des Prix Unitaire).
            </p>
          </div>
        )}
      </div>

      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md bg-white dark:bg-dark-dialog shadow-xl">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-dark-text-primary mb-2">Supprimer le Bordereau des Prix</h2>
              <p className="text-slate-600 dark:text-dark-text-disabled mb-6">
                Êtes-vous sûr de vouloir supprimer ce Bordereau des Prix ?<br/>
                Cette action est irréversible.
              </p>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setProjectToDelete(null)}
                  className="px-4 py-2 text-slate-600 dark:text-dark-text-disabled bg-slate-100 dark:bg-dark-surface hover:bg-slate-200 dark:bg-dark-border rounded-lg font-medium transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={confirmDeleteBoq}
                  className="px-4 py-2 text-white dark:text-dark-text-primary bg-red-600 hover:bg-red-700 rounded-lg font-medium transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
