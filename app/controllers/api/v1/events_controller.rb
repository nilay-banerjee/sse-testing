# frozen_string_literal: true

class Api::V1::EventsController < ApplicationController
  include ActionController::Live

  skip_before_action :verify_authenticity_token

  @@timer_end_at = nil

  def create
    @@timer_end_at = Time.now + 60.seconds
    render json: { remaining_seconds: 60 }
  end

  def index
    response.headers["Content-Type"] = "text/event-stream"
    response.headers["Last-Modified"] = Time.now.httpdate
    response.headers["Cache-Control"] = "no-cache"

    sse = ActionController::Live::SSE.new(response.stream, event: "message")

    loop do
      remaining = if @@timer_end_at
        (@@timer_end_at - Time.now).ceil.clamp(0, 60)
      else
        0
      end

      sse.write({ remaining_seconds: remaining })

      break if remaining <= 0

      sleep 10
    end
  ensure
    sse.close
  end
end
