# frozen_string_literal: true

class Api::V1::EventsController < ApplicationController
  include ActionController::Live

  skip_before_action :verify_authenticity_token

  def index
    response.headers["Content-Type"] = "text/event-stream"
    response.headers["Last-Modified"] = Time.now.httpdate
    response.headers["Cache-Control"] = "no-cache"

    sse = ActionController::Live::SSE.new(response.stream, event: "message")

    sse.write({ message: "Hi There" })
  ensure
    sse.close
  end
end
