import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart, ChartDataset, registerables } from 'chart.js';
import 'chartjs-adapter-moment';
import moment from 'moment';

Chart.register(...registerables);

type ProjectPoint = { x: number; y: number };
import { ProjectNewModel } from '../../../../shared/models/project-new.model';
import { NewProjectUtils } from '../../../../shared/utils/new-project.utils';

@Component({
  selector: 'app-profile-projects-chart',
  templateUrl: './profile-projects-chart.component.html',
  styleUrls: ['./profile-projects-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ProfileProjectsChartComponent implements OnChanges {
  @ViewChild('chart', { static: false })
  chart: ElementRef;

  @Input()
  projects: ProjectNewModel[] = [];

  @Input()
  projectsMaxPeriod: moment.Moment[];

  private readonly colors = [
    'rgba(119, 227, 200,',
    'rgba(246, 138, 136,',
    'rgba(202, 208, 72,',
    'rgba(66, 146, 139,',
    'rgba(34, 180, 196,',
    'rgba(250, 154, 15,',
    'rgba(164, 153, 142,',
    'rgba(89, 166, 94,',
    'rgba(199, 72, 74,',
    'rgba(91, 52, 36,',
  ];

  constructor(private elRef: ElementRef) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.projects?.currentValue || changes?.projectsMaxPeriod?.currentValue) {
      const datasets: ChartDataset<'line', ProjectPoint[]>[] = this.generateDatasetsFromProjects(
        this.projects,
        this.projectsMaxPeriod
      );

      this.generateBarChart(datasets);
    }
  }

  private generateDatasetsFromProjects(projects: ProjectNewModel[], datesPeriod: moment.Moment[]) {
    return projects.map((p, i) => ({
      label: p.project_name,
      stepped: 'middle' as const,
      fill: true,
      backgroundColor: `${this.colors[i]} 1)`,
      borderWidth: 1,
      data: datesPeriod?.map((d) => {
        const fromMetadata = p.metadata.find((m) => d.isSame(NewProjectUtils.mapMetadataToDate(m), 'months'));

        return {
          x: d.valueOf(),
          y: fromMetadata ? fromMetadata.percent : 0,
        };
      }),
    }));
  }

  private generateBarChart(datasets: ChartDataset<'line', ProjectPoint[]>[]) {
    const canvas = document.createElement('canvas');
    this.elRef.nativeElement.innerHTML = '';
    this.elRef.nativeElement.appendChild(canvas);

    new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        datasets,
      },
      options: {
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: {
            // Hide projects the user had no share in that month.
            filter: (item) => (item.raw as ProjectPoint).y !== 0,
            callbacks: {
              title: (items) => (items.length ? moment(items[0].parsed.x).format('MMM YYYY') : ''),
            },
          },
        },
        scales: {
          x: {
            type: 'time',
            stacked: true,
            reverse: true,
            time: { unit: 'month' },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            max: 110,
          },
        },
      },
    });
  }
}
