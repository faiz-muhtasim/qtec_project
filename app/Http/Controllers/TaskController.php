<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController
{
    // GET /tasks
    public function index(Request $request): JsonResponse
    {
        $query = Task::where('user_id', $request->user()->id);

        // Search by title or description
        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%')
                ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by due date
        if ($request->has('due_date')) {
            $query->whereDate('due_date', $request->due_date);
        }

        $tasks = $query->orderBy('created_at', 'desc')->orderBy('id', 'desc')->paginate(10);

        return TaskResource::collection($tasks)->response();
    }

    // POST /tasks
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return TaskResource::make($task)->response()->setStatusCode(201);
    }

    // PUT /tasks/{id}
    public function update(UpdateTaskRequest $request, $id): JsonResponse
    {
        $task = Task::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        $task->update($request->validated());

        return TaskResource::make($task)->response();
    }

    // DELETE /tasks/{id}
    public function destroy(Request $request, $id): JsonResponse
    {
        $task = Task::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        $task->delete();

        return response()->json(['message' => 'Task deleted successfully.']);
    }

    // PATCH /tasks/{id}/status
    public function updateStatus(UpdateTaskRequest $request, $id): JsonResponse
    {
        $task = Task::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        $task->update(['status' => $request->status]);

        return TaskResource::make($task)->response();
    }

    // GET /tasks/{id}
    public function show(Request $request, $id): JsonResponse
    {
        $task = Task::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        return TaskResource::make($task)->response();
    }

}